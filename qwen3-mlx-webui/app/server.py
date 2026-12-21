"""
老猫的TTS工具箱 —— MLX API Server
FastAPI backend compatible with the beautiful Mac01 UI, using MLX for inference
"""
import os
import sys
import io
import gc
import base64
import logging
import warnings
from pathlib import Path
from typing import Optional, List
from contextlib import asynccontextmanager

# Suppress warnings
os.environ["TOKENIZERS_PARALLELISM"] = "false"
warnings.filterwarnings("ignore", category=UserWarning)
warnings.filterwarnings("ignore", category=FutureWarning)

from fastapi import FastAPI, HTTPException, Response, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
import re
import json as json_module
from pydantic import BaseModel, Field
import numpy as np

try:
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    from mlx_audio.tts.generate import generate_audio
except ImportError:
    print("Error: 'mlx_audio' library not found.")
    print("Please run the install script first.")
    sys.exit(1)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Configuration
BASE_DIR = Path(__file__).parent
MODELS_DIR = BASE_DIR / "models"
VOICES_DIR = BASE_DIR / "voices"
OUTPUTS_DIR = BASE_DIR / "outputs"
STATIC_DIR = BASE_DIR / "static"
SAMPLE_RATE = 24000


def ensure_wav_bytes(audio_bytes: bytes) -> bytes:
    """Convert any audio format (MP3, M4A, etc.) to proper PCM WAV bytes.

    Returns the original bytes unchanged if already a valid WAV file.
    """
    # Check for RIFF/WAV header
    if audio_bytes[:4] == b'RIFF' and audio_bytes[8:12] == b'WAVE':
        return audio_bytes

    logger.info("Converting non-WAV audio to WAV format")
    import tempfile
    import soundfile as sf
    import librosa

    # Write original bytes to temp file for librosa to decode
    with tempfile.NamedTemporaryFile(suffix=".audio", delete=False) as tmp_in:
        tmp_in.write(audio_bytes)
        tmp_in_path = tmp_in.name

    try:
        y, sr = librosa.load(tmp_in_path, sr=None, mono=False)
        # Write as proper WAV
        wav_buffer = io.BytesIO()
        sf.write(wav_buffer, y.T if y.ndim > 1 else y, sr, format="WAV", subtype="PCM_16")
        wav_buffer.seek(0)
        return wav_buffer.read()
    finally:
        if os.path.exists(tmp_in_path):
            os.unlink(tmp_in_path)

# Model mapping: UI slot -> HF repository ID (and optional legacy local snapshot folder)
# The loader first tries the local models/ symlink snapshot; if missing or broken,
# it pulls from the HF repo via snapshot_download (default: compare remote commit,
# download incrementally only when there is a newer revision).
MODEL_PATHS = {
    "custom_voice_pro": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit",
        "local": "Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit",
    },
    "custom_voice_lite": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit",
        "local": "Qwen3-TTS-12Hz-0.6B-CustomVoice-8bit",
    },
    "voice_design_pro": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit",
        "local": "Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit",
    },
    "voice_design_lite": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit",
        "local": "Qwen3-TTS-0.6B-VoiceDesign-8bit",
    },
    "base_pro": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit",
        "local": "Qwen3-TTS-12Hz-1.7B-Base-8bit",
    },
    "base_lite": {
        "repo": "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit",
        "local": "Qwen3-TTS-12Hz-0.6B-Base-8bit",
    },
}

# Global model cache
loaded_models = {}
current_model_type = None


def _local_snapshot(folder_name: str) -> Optional[Path]:
    """Return the legacy local models/ symlink snapshot if it exists and resolves."""
    if not folder_name:
        return None
    full_path = MODELS_DIR / folder_name
    if not full_path.exists():
        return None
    snapshots_dir = full_path / "snapshots"
    if snapshots_dir.exists():
        subfolders = [f for f in snapshots_dir.iterdir() if not f.name.startswith('.')]
        if subfolders:
            return subfolders[0]
    return full_path


def resolve_model_source(slot: dict) -> str:
    """Resolve a model slot to a usable local path or HF repo ID.

    Prefers the existing local snapshot (no network); otherwise returns the HF repo
    ID, which mlx_audio / snapshot_download resolves and downloads on first use.
    """
    local = _local_snapshot(slot.get("local", ""))
    if local is not None:
        return str(local)
    return slot["repo"]


def get_available_model(model_type: str):
    """Get the best available model (prefer lite for speed, fall back to pro)."""
    global loaded_models, current_model_type

    # Check if we need to switch models
    if current_model_type != model_type:
        # Clear previous models to save memory
        loaded_models.clear()
        gc.collect()
        current_model_type = model_type

    if model_type in loaded_models:
        return loaded_models[model_type]

    # Try lite first (faster), then pro
    for suffix in ["_lite", "_pro"]:
        key = f"{model_type}{suffix}"
        if key in MODEL_PATHS:
            source = resolve_model_source(MODEL_PATHS[key])
            logger.info(f"Loading model from {source}")
            model = load_model(source)
            loaded_models[model_type] = model
            return model

    raise HTTPException(status_code=500, detail=f"No {model_type} model found. Please run the install script.")


# Pydantic models for API
class CustomVoiceRequest(BaseModel):
    text: str
    language: str = "Auto"
    speaker: str = "Vivian"
    instruct: str = ""
    speed: float = 1.0
    response_format: str = "base64"


class VoiceDesignRequest(BaseModel):
    text: str
    language: str = "Auto"
    instruct: str
    speed: float = 1.0
    response_format: str = "base64"


class VoiceCloneRequest(BaseModel):
    text: str
    language: str = "Auto"
    ref_audio_base64: Optional[str] = None
    ref_audio_url: Optional[str] = None
    ref_text: Optional[str] = None
    x_vector_only_mode: bool = False
    speed: float = 1.0
    response_format: str = "base64"


class AudioResponse(BaseModel):
    audio: str
    sample_rate: int = 24000
    format: str = "wav"


class SpeakerInfo(BaseModel):
    name: str
    description: str
    native_language: str


class SpeakersResponse(BaseModel):
    speakers: List[SpeakerInfo]


class LanguagesResponse(BaseModel):
    languages: List[str]


# Speaker information (matching Mac01)
SPEAKERS = [
    SpeakerInfo(name="Vivian", description="Bright, slightly edgy young female voice", native_language="Chinese"),
    SpeakerInfo(name="Serena", description="Warm, gentle young female voice", native_language="Chinese"),
    SpeakerInfo(name="Uncle_Fu", description="Seasoned male voice with a low, mellow timbre", native_language="Chinese"),
    SpeakerInfo(name="Dylan", description="Youthful Beijing male voice with a clear, natural timbre", native_language="Chinese"),
    SpeakerInfo(name="Eric", description="Lively Chengdu male voice with a slightly husky brightness", native_language="Chinese"),
    SpeakerInfo(name="Ryan", description="Dynamic male voice with strong rhythmic drive", native_language="English"),
    SpeakerInfo(name="Aiden", description="Sunny American male voice with a clear midrange", native_language="English"),
    SpeakerInfo(name="Ono_Anna", description="Playful Japanese female voice with a light, nimble timbre", native_language="Japanese"),
    SpeakerInfo(name="Sohee", description="Warm Korean female voice with rich emotion", native_language="Korean"),
]

SUPPORTED_LANGUAGES = [
    "Auto", "Chinese", "English", "Japanese", "Korean",
    "German", "French", "Russian", "Portuguese", "Spanish", "Italian"
]


def numpy_to_wav_bytes(audio_data: np.ndarray, sample_rate: int) -> bytes:
    """Convert numpy array to WAV bytes."""
    import wave

    # Normalize and convert to int16
    audio_data = np.clip(audio_data, -1.0, 1.0)
    audio_int16 = (audio_data * 32767).astype(np.int16)

    # Create WAV in memory
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(audio_int16.tobytes())

    return buffer.getvalue()


def numpy_to_base64(audio_data: np.ndarray, sample_rate: int) -> str:
    """Convert numpy array to base64 encoded WAV."""
    wav_bytes = numpy_to_wav_bytes(audio_data, sample_rate)
    return base64.b64encode(wav_bytes).decode('utf-8')


def generate_with_temp_dir(model, **kwargs):
    """Generate audio using MLX and return the audio data."""
    import shutil
    import time

    temp_dir = f"temp_{int(time.time() * 1000)}"
    os.makedirs(temp_dir, exist_ok=True)

    try:
        generate_audio(model=model, output_path=temp_dir, **kwargs)

        # Read the generated audio
        output_file = os.path.join(temp_dir, "audio_000.wav")
        if os.path.exists(output_file):
            import wave
            with wave.open(output_file, 'rb') as wav_file:
                frames = wav_file.readframes(wav_file.getnframes())
                sample_rate = wav_file.getframerate()
                audio_data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32767.0
                return audio_data, sample_rate

        raise Exception("Audio generation failed - no output file")
    finally:
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir, ignore_errors=True)


def chunk_text(text: str, max_chunk_size: int = 500) -> List[str]:
    """
    Split text into chunks by sentences, keeping chunks under max_chunk_size.
    Tries to maintain natural sentence boundaries for better TTS quality.
    """
    # Split by sentence-ending punctuation
    sentence_pattern = r'(?<=[.!?])\s+'
    sentences = re.split(sentence_pattern, text.strip())

    chunks = []
    current_chunk = ""

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        # If adding this sentence would exceed max size, save current chunk
        if current_chunk and len(current_chunk) + len(sentence) + 1 > max_chunk_size:
            chunks.append(current_chunk.strip())
            current_chunk = sentence
        else:
            if current_chunk:
                current_chunk += " " + sentence
            else:
                current_chunk = sentence

    # Don't forget the last chunk
    if current_chunk.strip():
        chunks.append(current_chunk.strip())

    # If no chunks (text had no sentence boundaries), split by max size
    if not chunks and text.strip():
        text = text.strip()
        while text:
            # Try to split at a space near max_chunk_size
            if len(text) <= max_chunk_size:
                chunks.append(text)
                break
            split_pos = text.rfind(' ', 0, max_chunk_size)
            if split_pos == -1:
                split_pos = max_chunk_size
            chunks.append(text[:split_pos].strip())
            text = text[split_pos:].strip()

    return chunks


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    logger.info("Starting 老猫的TTS工具箱 MLX API Server")

    # Create directories
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    VOICES_DIR.mkdir(parents=True, exist_ok=True)

    yield

    logger.info("Shutting down 老猫的TTS工具箱 MLX API Server")


# Create FastAPI application
app = FastAPI(
    title="老猫的TTS工具箱",
    description="本地 MLX 文本转语音工具箱：自定义角色、语音设计与语音克隆",
    version="1.0.0",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def no_cache_static(request, call_next):
    """Disable browser caching for HTML/JS/CSS so UI updates always refresh."""
    response = await call_next(request)
    if request.url.path.startswith("/static/") or request.url.path in ("/", "/demo"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

# Mount static files
if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
    logger.info(f"Static files mounted from {STATIC_DIR}")


# ============= CustomVoice Endpoints =============

@app.post("/api/v1/custom-voice/generate")
async def generate_custom_voice(request: CustomVoiceRequest):
    """Generate speech using CustomVoice model with preset speakers."""
    try:
        logger.info(f"Generating custom voice for speaker: {request.speaker}")

        model = get_available_model("custom_voice")

        audio_data, sr = generate_with_temp_dir(
            model,
            text=request.text,
            voice=request.speaker,
            instruct=request.instruct or "Normal tone",
            speed=request.speed,
        )

        if request.response_format == "base64":
            return AudioResponse(
                audio=numpy_to_base64(audio_data, sr),
                sample_rate=sr,
                format="wav"
            )
        else:
            wav_bytes = numpy_to_wav_bytes(audio_data, sr)
            return Response(
                content=wav_bytes,
                media_type="audio/wav",
                headers={"Content-Disposition": f"attachment; filename=custom_voice_{request.speaker}.wav"}
            )

    except Exception as e:
        logger.error(f"Error generating custom voice: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/custom-voice/speakers", response_model=SpeakersResponse)
async def list_speakers():
    """List available speakers for CustomVoice model."""
    return SpeakersResponse(speakers=SPEAKERS)


@app.get("/api/v1/custom-voice/languages", response_model=LanguagesResponse)
async def list_languages():
    """List supported languages for CustomVoice model."""
    return LanguagesResponse(languages=SUPPORTED_LANGUAGES)


# ============= VoiceDesign Endpoints =============

@app.post("/api/v1/voice-design/generate")
async def generate_voice_design(request: VoiceDesignRequest):
    """Generate speech using VoiceDesign model with natural language voice description."""
    try:
        logger.info(f"Generating voice design with instruct: {request.instruct[:50]}...")

        model = get_available_model("voice_design")

        audio_data, sr = generate_with_temp_dir(
            model,
            text=request.text,
            instruct=request.instruct,
        )

        if request.response_format == "base64":
            return AudioResponse(
                audio=numpy_to_base64(audio_data, sr),
                sample_rate=sr,
                format="wav"
            )
        else:
            wav_bytes = numpy_to_wav_bytes(audio_data, sr)
            return Response(
                content=wav_bytes,
                media_type="audio/wav",
                headers={"Content-Disposition": "attachment; filename=voice_design.wav"}
            )

    except Exception as e:
        logger.error(f"Error generating voice design: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============= Voice Clone (Base) Endpoints =============

@app.post("/api/v1/base/clone")
async def clone_voice(request: VoiceCloneRequest):
    """Generate speech using Base model with voice cloning from reference audio."""
    try:
        logger.info("Generating voice clone")

        if not request.ref_audio_base64 and not request.ref_audio_url:
            raise HTTPException(status_code=400, detail="Either ref_audio_url or ref_audio_base64 must be provided")

        model = get_available_model("base")

        # Decode reference audio
        ref_audio_path = None
        temp_ref_file = None

        if request.ref_audio_base64:
            import tempfile
            audio_bytes = ensure_wav_bytes(base64.b64decode(request.ref_audio_base64))
            temp_ref_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
            temp_ref_file.write(audio_bytes)
            temp_ref_file.close()
            ref_audio_path = temp_ref_file.name

        try:
            audio_data, sr = generate_with_temp_dir(
                model,
                text=request.text,
                ref_audio=ref_audio_path,
                ref_text=request.ref_text or ".",
            )

            if request.response_format == "base64":
                return AudioResponse(
                    audio=numpy_to_base64(audio_data, sr),
                    sample_rate=sr,
                    format="wav"
                )
            else:
                wav_bytes = numpy_to_wav_bytes(audio_data, sr)
                return Response(
                    content=wav_bytes,
                    media_type="audio/wav",
                    headers={"Content-Disposition": "attachment; filename=voice_clone.wav"}
                )
        finally:
            if temp_ref_file and os.path.exists(temp_ref_file.name):
                os.unlink(temp_ref_file.name)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating voice clone: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class StreamingVoiceCloneRequest(BaseModel):
    ref_audio_base64: Optional[str] = None
    ref_audio_url: Optional[str] = None
    ref_text: Optional[str] = None
    text: str
    language: str = "Auto"
    speed: float = 1.0
    chunk_size: int = 500  # Max characters per chunk
    seed: Optional[int] = None  # Random seed for consistent voice across chunks


@app.post("/api/v1/base/clone/stream")
async def clone_voice_stream(request: StreamingVoiceCloneRequest):
    """Stream voice clone audio in chunks for real-time playback."""

    logger.info(f"Clone stream request received, text length: {len(request.text)}")

    def generate_chunks():
        try:
            logger.info("Clone stream generator started")

            if not request.ref_audio_base64 and not request.ref_audio_url:
                yield f"data: {json_module.dumps({'error': 'Either ref_audio_url or ref_audio_base64 must be provided'})}\n\n"
                return

            model = get_available_model("base")
            logger.info("Model loaded for clone stream")

            # Prepare reference audio
            import tempfile
            temp_ref_file = None
            if request.ref_audio_base64:
                audio_bytes = ensure_wav_bytes(base64.b64decode(request.ref_audio_base64))
                temp_ref_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
                temp_ref_file.write(audio_bytes)
                temp_ref_file.close()
                ref_audio_path = temp_ref_file.name
                logger.info(f"Reference audio prepared: {temp_ref_file.name}")

            try:
                # Chunk the text
                chunks = chunk_text(request.text, request.chunk_size)
                total_chunks = len(chunks)

                logger.info(f"Streaming voice clone: {total_chunks} chunks from {len(request.text)} chars")

                # Send initial metadata
                yield f"data: {json_module.dumps({'type': 'start', 'total_chunks': total_chunks, 'total_chars': len(request.text)})}\n\n"

                for i, chunk_text_content in enumerate(chunks):
                    logger.info(f"Generating chunk {i+1}/{total_chunks}: {len(chunk_text_content)} chars")

                    # Set seed for consistent voice across chunks
                    if request.seed is not None:
                        mx.random.seed(request.seed)
                        logger.info(f"Set random seed to {request.seed} for chunk {i+1}")

                    # Generate audio for this chunk
                    audio_data, sr = generate_with_temp_dir(
                        model,
                        text=chunk_text_content,
                        ref_audio=ref_audio_path,
                        ref_text=request.ref_text or ".",
                    )

                    # Convert to base64
                    audio_base64 = numpy_to_base64(audio_data, sr)

                    # Send chunk
                    chunk_data = {
                        'type': 'chunk',
                        'chunk_index': i,
                        'total_chunks': total_chunks,
                        'audio': audio_base64,
                        'sample_rate': sr,
                        'text': chunk_text_content,
                    }
                    logger.info(f"Sending chunk {i+1}/{total_chunks}")
                    yield f"data: {json_module.dumps(chunk_data)}\n\n"

                # Send completion
                logger.info("Sending done message")
                yield f"data: {json_module.dumps({'type': 'done', 'total_chunks': total_chunks})}\n\n"

            finally:
                if temp_ref_file and os.path.exists(temp_ref_file.name):
                    os.unlink(temp_ref_file.name)

        except Exception as e:
            import traceback
            logger.error(f"Error in streaming voice clone: {e}")
            logger.error(traceback.format_exc())
            yield f"data: {json_module.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(
        generate_chunks(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@app.post("/api/v1/base/upload-ref-audio")
async def upload_reference_audio(file: UploadFile = File(...)):
    """Upload reference audio file and get base64 encoded data."""
    try:
        logger.info(f"Uploading reference audio: {file.filename}")

        content = await file.read()
        audio_base64 = base64.b64encode(content).decode("utf-8")

        return {
            "filename": file.filename,
            "content_type": file.content_type,
            "audio_base64": audio_base64,
            "message": "File uploaded and encoded successfully"
        }

    except Exception as e:
        logger.error(f"Error uploading reference audio: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Storage for saved voice prompts (with file-based persistence)
saved_voice_prompts = {}
SAVED_VOICES_DIR = VOICES_DIR / "saved"


def load_saved_voices():
    """Load all saved voice prompts from disk on startup."""
    global saved_voice_prompts
    SAVED_VOICES_DIR.mkdir(parents=True, exist_ok=True)

    count = 0
    for voice_dir in SAVED_VOICES_DIR.iterdir():
        if voice_dir.is_dir():
            metadata_file = voice_dir / "metadata.json"
            audio_file = voice_dir / "audio.wav"

            if metadata_file.exists() and audio_file.exists():
                try:
                    import json
                    with open(metadata_file, "r") as f:
                        metadata = json.load(f)

                    # Load audio as base64 (convert to WAV if needed)
                    with open(audio_file, "rb") as f:
                        raw_bytes = f.read()
                    wav_bytes = ensure_wav_bytes(raw_bytes)
                    if wav_bytes is not raw_bytes:
                        # Re-save the converted file
                        with open(audio_file, "wb") as f:
                            f.write(wav_bytes)
                        logger.info(f"Converted {voice_dir.name}/audio.wav to proper WAV format")
                    audio_base64 = base64.b64encode(wav_bytes).decode("utf-8")

                    prompt_id = voice_dir.name
                    saved_voice_prompts[prompt_id] = {
                        "ref_audio_base64": audio_base64,
                        "ref_text": metadata.get("ref_text"),
                        "name": metadata.get("name", f"Voice_{prompt_id[:8]}"),
                        "x_vector_only_mode": metadata.get("x_vector_only_mode", False),
                    }
                    count += 1
                except Exception as e:
                    logger.error(f"Error loading voice {voice_dir.name}: {e}")

    logger.info(f"Loaded {count} saved voice prompts from disk")


def save_voice_to_disk(prompt_id: str, data: dict):
    """Save a voice prompt to disk."""
    voice_dir = SAVED_VOICES_DIR / prompt_id
    voice_dir.mkdir(parents=True, exist_ok=True)

    # Save metadata (without audio)
    import json
    metadata = {
        "name": data.get("name"),
        "ref_text": data.get("ref_text"),
        "x_vector_only_mode": data.get("x_vector_only_mode", False),
    }
    with open(voice_dir / "metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)

    # Save audio as WAV file (convert if needed)
    audio_bytes = base64.b64decode(data["ref_audio_base64"])
    audio_bytes = ensure_wav_bytes(audio_bytes)
    with open(voice_dir / "audio.wav", "wb") as f:
        f.write(audio_bytes)

    logger.info(f"Saved voice {prompt_id} to disk")


def delete_voice_from_disk(prompt_id: str):
    """Delete a voice prompt from disk."""
    import shutil
    voice_dir = SAVED_VOICES_DIR / prompt_id
    if voice_dir.exists():
        shutil.rmtree(voice_dir)
        logger.info(f"Deleted voice {prompt_id} from disk")


# Load saved voices on module import
load_saved_voices()


class CreatePromptRequest(BaseModel):
    ref_audio_base64: Optional[str] = None
    ref_audio_url: Optional[str] = None
    ref_text: Optional[str] = None
    name: Optional[str] = None  # Optional name for the saved voice
    x_vector_only_mode: bool = False


class CreatePromptResponse(BaseModel):
    prompt_id: str
    message: str


@app.post("/api/v1/base/create-prompt", response_model=CreatePromptResponse)
async def create_voice_clone_prompt(request: CreatePromptRequest):
    """Create a reusable voice clone prompt from reference audio."""
    try:
        logger.info("Creating voice clone prompt")

        if not request.ref_audio_base64 and not request.ref_audio_url:
            raise HTTPException(status_code=400, detail="Either ref_audio_url or ref_audio_base64 must be provided")

        import uuid

        # Generate unique prompt ID
        prompt_id = str(uuid.uuid4())

        # Store the prompt data (reference audio and text)
        prompt_data = {
            "ref_audio_base64": request.ref_audio_base64,
            "ref_text": request.ref_text,
            "name": request.name or f"Voice_{prompt_id[:8]}",
            "x_vector_only_mode": request.x_vector_only_mode,
        }
        saved_voice_prompts[prompt_id] = prompt_data

        # Persist to disk
        save_voice_to_disk(prompt_id, prompt_data)

        logger.info(f"Created voice clone prompt with ID: {prompt_id}")

        return CreatePromptResponse(
            prompt_id=prompt_id,
            message="Prompt created successfully"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating voice clone prompt: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class GenerateWithPromptRequest(BaseModel):
    prompt_id: str
    text: str
    language: str = "Auto"
    speed: float = 1.0
    response_format: str = "base64"


@app.post("/api/v1/base/generate-with-prompt")
async def generate_with_voice_clone_prompt(request: GenerateWithPromptRequest):
    """Generate speech using a saved voice clone prompt."""
    try:
        logger.info(f"Generating with voice clone prompt: {request.prompt_id}")

        # Get stored prompt
        if request.prompt_id not in saved_voice_prompts:
            raise HTTPException(status_code=404, detail=f"Prompt ID not found: {request.prompt_id}")

        prompt_data = saved_voice_prompts[request.prompt_id]

        model = get_available_model("base")

        # Decode reference audio (ensure WAV format)
        import tempfile
        audio_bytes = ensure_wav_bytes(base64.b64decode(prompt_data["ref_audio_base64"]))
        temp_ref_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
        temp_ref_file.write(audio_bytes)
        temp_ref_file.close()

        try:
            audio_data, sr = generate_with_temp_dir(
                model,
                text=request.text,
                ref_audio=temp_ref_file.name,
                ref_text=prompt_data["ref_text"] or ".",
            )

            if request.response_format == "base64":
                return AudioResponse(
                    audio=numpy_to_base64(audio_data, sr),
                    sample_rate=sr,
                    format="wav"
                )
            else:
                wav_bytes = numpy_to_wav_bytes(audio_data, sr)
                return Response(
                    content=wav_bytes,
                    media_type="audio/wav",
                    headers={"Content-Disposition": "attachment; filename=voice_clone_prompt.wav"}
                )
        finally:
            if os.path.exists(temp_ref_file.name):
                os.unlink(temp_ref_file.name)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating with voice clone prompt: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class StreamingGenerateWithPromptRequest(BaseModel):
    prompt_id: str
    text: str
    language: str = "Auto"
    speed: float = 1.0
    chunk_size: int = 500
    seed: Optional[int] = None  # Random seed for consistent voice across chunks


@app.post("/api/v1/base/generate-with-prompt/stream")
async def stream_generate_with_voice_clone_prompt(request: StreamingGenerateWithPromptRequest):
    """Stream speech generation using a saved voice clone prompt."""

    logger.info(f"Stream request received for prompt_id: {request.prompt_id}, text length: {len(request.text)}")
    logger.info(f"Available prompts: {list(saved_voice_prompts.keys())}")

    def generate_chunks():
        try:
            logger.info("Generator started")

            # Get stored prompt
            if request.prompt_id not in saved_voice_prompts:
                logger.error(f"Prompt ID not found: {request.prompt_id}")
                yield f"data: {json_module.dumps({'type': 'error', 'error': f'Prompt ID not found: {request.prompt_id}'})}\n\n"
                return

            prompt_data = saved_voice_prompts[request.prompt_id]
            logger.info(f"Found prompt data for: {prompt_data.get('name', 'unnamed')}")

            model = get_available_model("base")
            logger.info("Model loaded")

            # Prepare reference audio (ensure WAV format)
            import tempfile
            audio_bytes = ensure_wav_bytes(base64.b64decode(prompt_data["ref_audio_base64"]))
            temp_ref_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
            temp_ref_file.write(audio_bytes)
            temp_ref_file.close()
            logger.info(f"Temp reference audio created: {temp_ref_file.name}")

            try:
                # Chunk the text
                chunks = chunk_text(request.text, request.chunk_size)
                total_chunks = len(chunks)

                logger.info(f"Streaming with saved prompt: {total_chunks} chunks from {len(request.text)} chars")

                # Send initial metadata
                start_msg = f"data: {json_module.dumps({'type': 'start', 'total_chunks': total_chunks, 'total_chars': len(request.text), 'voice_name': prompt_data.get('name', '')})}\n\n"
                logger.info(f"Sending start message")
                yield start_msg

                for i, chunk_text_content in enumerate(chunks):
                    logger.info(f"Generating chunk {i+1}/{total_chunks}: {len(chunk_text_content)} chars")

                    # Set seed for consistent voice across chunks
                    if request.seed is not None:
                        mx.random.seed(request.seed)
                        logger.info(f"Set random seed to {request.seed} for chunk {i+1}")

                    # Generate audio for this chunk
                    audio_data, sr = generate_with_temp_dir(
                        model,
                        text=chunk_text_content,
                        ref_audio=temp_ref_file.name,
                        ref_text=prompt_data["ref_text"] or ".",
                    )
                    logger.info(f"Chunk {i+1} generated, audio shape: {audio_data.shape if hasattr(audio_data, 'shape') else len(audio_data)}")

                    # Convert to base64
                    audio_base64 = numpy_to_base64(audio_data, sr)

                    # Send chunk
                    chunk_data = {
                        'type': 'chunk',
                        'chunk_index': i,
                        'total_chunks': total_chunks,
                        'audio': audio_base64,
                        'sample_rate': sr,
                        'text': chunk_text_content,
                    }
                    logger.info(f"Sending chunk {i+1}/{total_chunks}")
                    yield f"data: {json_module.dumps(chunk_data)}\n\n"

                # Send completion
                logger.info("Sending done message")
                yield f"data: {json_module.dumps({'type': 'done', 'total_chunks': total_chunks})}\n\n"

            finally:
                if os.path.exists(temp_ref_file.name):
                    os.unlink(temp_ref_file.name)

        except Exception as e:
            import traceback
            logger.error(f"Error in streaming with saved prompt: {e}")
            logger.error(traceback.format_exc())
            yield f"data: {json_module.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(
        generate_chunks(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@app.get("/api/v1/base/prompts")
async def list_saved_prompts():
    """List all saved voice clone prompts."""
    prompts = []
    for prompt_id, data in saved_voice_prompts.items():
        prompts.append({
            "prompt_id": prompt_id,
            "ref_text": data.get("ref_text", ""),
            "name": data.get("name", ""),
            "x_vector_only_mode": data.get("x_vector_only_mode", False),
        })
    return {"prompts": prompts, "count": len(prompts)}


@app.get("/api/v1/base/prompts/{prompt_id}")
async def get_saved_prompt(prompt_id: str):
    """Get a specific saved voice clone prompt."""
    if prompt_id not in saved_voice_prompts:
        raise HTTPException(status_code=404, detail=f"Prompt ID not found: {prompt_id}")

    data = saved_voice_prompts[prompt_id]
    return {
        "prompt_id": prompt_id,
        "ref_text": data.get("ref_text", ""),
        "name": data.get("name", ""),
        "x_vector_only_mode": data.get("x_vector_only_mode", False),
        "has_audio": bool(data.get("ref_audio_base64")),
    }


@app.delete("/api/v1/base/prompts/{prompt_id}")
async def delete_saved_prompt(prompt_id: str):
    """Delete a saved voice clone prompt."""
    if prompt_id not in saved_voice_prompts:
        raise HTTPException(status_code=404, detail=f"Prompt ID not found: {prompt_id}")

    del saved_voice_prompts[prompt_id]

    # Delete from disk
    delete_voice_from_disk(prompt_id)

    return {"message": f"Prompt {prompt_id} deleted successfully"}


@app.get("/api/v1/base/cache/stats")
async def get_cache_stats():
    """Get voice prompt cache statistics (stub - caching not implemented in MLX version)."""
    return {
        "enabled": False,
        "size": 0,
        "max_size": 0,
        "hit_rate_percent": 0,
        "total_requests": 0,
        "message": "Voice prompt caching not implemented in MLX version"
    }


# ============= Save Voice & Transcribe Endpoints =============

class SaveGeneratedVoiceRequest(BaseModel):
    name: str
    ref_audio_base64: str
    ref_text: str


@app.post("/api/v1/base/save-voice")
async def save_generated_voice(request: SaveGeneratedVoiceRequest):
    """Save generated audio as a reusable voice clone prompt."""
    try:
        import uuid

        prompt_id = str(uuid.uuid4())
        prompt_data = {
            "ref_audio_base64": request.ref_audio_base64,
            "ref_text": request.ref_text,
            "name": request.name,
            "x_vector_only_mode": False,
        }
        saved_voice_prompts[prompt_id] = prompt_data
        save_voice_to_disk(prompt_id, prompt_data)

        logger.info(f"Saved generated voice '{request.name}' with ID: {prompt_id}")

        return CreatePromptResponse(
            prompt_id=prompt_id,
            message=f"Voice '{request.name}' saved successfully"
        )
    except Exception as e:
        logger.error(f"Error saving voice: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class TranscribeRequest(BaseModel):
    ref_audio_base64: str


@app.post("/api/v1/base/transcribe")
async def transcribe_reference_audio(request: TranscribeRequest):
    """Transcribe reference audio using Whisper (MLX)."""
    try:
        whisper_model = os.environ.get(
            "WHISPER_MODEL", "mlx-community/whisper-small-mlx-q4"
        )
        logger.info(f"Transcribing reference audio with mlx-whisper ({whisper_model})")

        import tempfile
        import mlx_whisper

        # Decode base64 audio to temp file
        audio_bytes = base64.b64decode(request.ref_audio_base64)
        temp_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
        temp_file.write(audio_bytes)
        temp_file.close()

        try:
            # Decode and resample to 16 kHz mono waveform. We use soundfile/librosa
            # instead of the ffmpeg CLI, which is not installed on this machine.
            import soundfile as sf
            import librosa

            wav_bytes = ensure_wav_bytes(audio_bytes)
            temp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
            temp_wav.write(wav_bytes)
            temp_wav.close()

            try:
                waveform, _sr = librosa.load(temp_wav.name, sr=16000, mono=True)
            except Exception:
                # Fallback: read with soundfile directly, then resample if needed
                y, sr = sf.read(temp_wav.name, dtype="float32", mono=True)
                waveform = librosa.resample(y, orig_sr=sr, target_sr=16000)

            result = mlx_whisper.transcribe(
                waveform,
                path_or_hf_repo=whisper_model,
            )
            text = result.get("text", "").strip()
            logger.info(f"Transcription result: {text[:100]}...")
            return {"text": text}
        finally:
            for tmp in (temp_file.name, temp_wav.name):
                if os.path.exists(tmp):
                    os.unlink(tmp)

    except Exception as e:
        logger.error(f"Error transcribing audio: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============= Health & Info Endpoints =============

@app.get("/health")
async def health_check():
    """Basic health check."""
    return {"status": "healthy", "backend": "mlx", "version": "1.0.0"}


@app.get("/health/models")
async def models_status():
    """Check which models are available and whether they are resident in memory."""
    status = {}
    for key, slot in MODEL_PATHS.items():
        local = _local_snapshot(slot.get("local", ""))
        status[key] = "available" if local is not None else "pending_download"

    # Resident-in-memory flags, aligned to the three UI status cards
    resident = {
        "custom_voice": "loaded" if current_model_type == "custom_voice" and loaded_models else "not_loaded",
        "voice_design": "loaded" if current_model_type == "voice_design" and loaded_models else "not_loaded",
        "base": "loaded" if current_model_type == "base" and loaded_models else "not_loaded",
    }
    return {"models": status, "resident": resident}


@app.post("/api/v1/base/unload-models")
async def unload_models():
    """Unload all loaded models and release memory.

    The backend process stays alive; models are reloaded lazily on the next
    generation / transcription request.
    """
    global loaded_models, current_model_type

    released = {"tts_models": list(loaded_models.keys())}

    # Drop cached TTS models
    loaded_models.clear()
    current_model_type = None

    # Drop cached Whisper model held by mlx_whisper's ModelHolder
    try:
        import importlib
        _whisper_transcribe = importlib.import_module("mlx_whisper.transcribe")
        if hasattr(_whisper_transcribe.ModelHolder, "model"):
            _whisper_transcribe.ModelHolder.model = None
            _whisper_transcribe.ModelHolder.model_path = None
            released["whisper"] = True
    except Exception as e:
        logger.warning(f"Could not reset Whisper holder: {e}")
        released["whisper"] = False

    # Force Python + MLX memory release
    gc.collect()
    try:
        import mlx.core as mx
        mx.metal.clear_cache()
    except Exception:
        pass

    logger.info("All models unloaded; memory released.")
    return {"status": "unloaded", "released": released}


@app.post("/api/v1/base/shutdown")
async def shutdown_backend():
    """Gracefully stop the whole backend process.

    Models are released first, then the response is sent; the Python process
    exits a short delay afterwards so the HTTP reply can reach the client.
    Restart is done via the desktop launcher script.
    """
    global loaded_models, current_model_type

    # Release cached models first (same cleanup as unload-models)
    loaded_models.clear()
    current_model_type = None
    try:
        import importlib
        _whisper_transcribe = importlib.import_module("mlx_whisper.transcribe")
        if hasattr(_whisper_transcribe.ModelHolder, "model"):
            _whisper_transcribe.ModelHolder.model = None
            _whisper_transcribe.ModelHolder.model_path = None
    except Exception as e:
        logger.warning(f"Could not reset Whisper holder: {e}")
    gc.collect()
    try:
        import mlx.core as mx
        mx.metal.clear_cache()
    except Exception:
        pass

    logger.info("Shutdown requested; exiting backend process shortly.")

    # Exit the whole interpreter after the response has been flushed.
    def _exit_later():
        import time as _time
        _time.sleep(1.0)
        logger.info("Backend process exiting now.")
        os._exit(0)

    import threading
    threading.Thread(target=_exit_later, daemon=True).start()

    return {"status": "shutting_down", "message": "Backend is stopping. Use the launcher script to restart."}


def _tts_repos():
    """Deduplicated TTS HF repo IDs referenced by MODEL_PATHS."""
    seen = []
    for slot in MODEL_PATHS.values():
        repo = slot["repo"]
        if repo not in seen:
            seen.append(repo)
    return seen


@app.post("/api/v1/base/check-updates")
async def check_model_updates():
    """Compare each TTS + Whisper repo against the local HF cache revision.

    Repos with a newer remote commit are pulled via snapshot_download, which
    overwrites/refreshes the local cache. Already-loaded models are released so
    the next generation loads the refreshed weights.

    Returns a per-repo report: up_to_date / updated / not_cached / error.
    """
    global loaded_models, current_model_type

    whisper_repo = os.environ.get("WHISPER_MODEL", "mlx-community/whisper-small-mlx-q4")
    repos = _tts_repos() + [whisper_repo]

    from huggingface_hub import HfApi, snapshot_download
    api = HfApi()

    report = []
    updated_any = False

    for repo in repos:
        entry = {"repo": repo, "status": "unknown", "local_revision": None, "remote_revision": None}
        try:
            # Local cached revision (if any)
            try:
                from huggingface_hub import scan_cache_dir
                cache = scan_cache_dir()
                local_rev = None
                for r in cache.repos:
                    if r.repo_id == repo:
                        revs = sorted(r.revisions, key=lambda x: x.last_modified, reverse=True)
                        if revs:
                            local_rev = revs[0].commit_hash
                        break
                entry["local_revision"] = local_rev
            except Exception as e:
                logger.warning(f"Local cache scan failed for {repo}: {e}")

            # Remote revision
            remote_info = api.model_info(repo)
            remote_rev = getattr(remote_info, "sha", None)
            entry["remote_revision"] = remote_rev

            if local_rev is None:
                # Not cached locally: download on first use
                entry["status"] = "not_cached"
                logger.info(f"{repo}: not cached locally; will download on first use.")
            elif remote_rev and local_rev != remote_rev:
                logger.info(f"{repo}: update available {local_rev[:8]} -> {remote_rev[:8]}, downloading...")
                snapshot_download(repo)
                entry["status"] = "updated"
                updated_any = True
            else:
                entry["status"] = "up_to_date"
                logger.info(f"{repo}: up to date ({(local_rev or '')[:8]}).")
        except Exception as e:
            entry["status"] = "error"
            entry["error"] = str(e)
            logger.warning(f"Update check failed for {repo}: {e}")
        report.append(entry)

    # Release loaded models so refreshed weights are picked up next generation
    loaded_models.clear()
    current_model_type = None
    try:
        import importlib
        _whisper_transcribe = importlib.import_module("mlx_whisper.transcribe")
        if hasattr(_whisper_transcribe.ModelHolder, "model"):
            _whisper_transcribe.ModelHolder.model = None
            _whisper_transcribe.ModelHolder.model_path = None
    except Exception:
        pass
    gc.collect()
    try:
        import mlx.core as mx
        mx.metal.clear_cache()
    except Exception:
        pass

    return {
        "status": "updated" if updated_any else "up_to_date",
        "updated_any": updated_any,
        "repos": report,
    }


@app.get("/")
async def root():
    """Serve the interactive demo page directly at root."""
    return _demo_page_response()


@app.get("/demo")
async def demo_page():
    """Legacy alias to the root demo page (kept for old bookmarks/tabs)."""
    return _demo_page_response()


def _demo_page_response():
    """Return the demo index.html as a no-cache HTML response."""
    demo_file = STATIC_DIR / "index.html"
    if demo_file.exists():
        return FileResponse(
            demo_file,
            media_type="text/html",
            headers={"Cache-Control": "no-store, no-cache, must-revalidate", "Pragma": "no-cache", "Expires": "0"},
        )
    return {"error": "Demo page not found", "hint": "Static files may not be installed"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=7860,
        reload=False,
    )
