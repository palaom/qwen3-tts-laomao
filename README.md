# Laomao's TTS Toolbox · Qwen3-TTS 1.7B MLX Local WebUI

English ｜ [简体中文](README.ch.md)

A web toolbox that runs Qwen3-TTS 1.7B locally on Apple Silicon Macs, accelerated by MLX. **All inference is fully offline and data never leaves your machine.** It offers text-to-speech, reference-audio voice cloning, voice design, and recording transcription, with a graphical launcher so you never have to memorize command-line instructions.

## Features

- **Three synthesis modes**
  - Base TTS: turn text directly into speech
  - CustomVoice: upload a reference audio to clone its timbre and synthesize
  - VoiceDesign: generate a target voice from a description
- **Automatic reference-audio transcription**: a local Whisper model recognizes the text on upload (language defaults to auto-detect)
- **Cloned-voice management**: saved cloned voices can be reused and selected directly in CustomVoice
- **Local WebUI**: access from a browser; phones and tablets can use it over the same LAN
- **One-click start/stop**: a graphical `.app` launcher; the top bar lets you check model updates and shut down the backend in one click
- **Automatic model download**: weights are fetched on first run and are not distributed with the repository

## Requirements

- Mac with Apple Silicon (M-series chips; MLX accelerates via Metal)
- Reference development environment: M2 Max / 32 GB unified memory / macOS 14 or later
- Disk space: about 6.5 GB for model weights (downloaded on first run)
- No network is needed for daily synthesis; it is only required for the first download and update checks

## Quick Start (First-Time Setup)

```bash
# 1. Install uv (the Python environment manager)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 2. Enter the app directory and create a Python 3.12 virtual environment
cd qwen3-mlx-webui/app
uv venv --python 3.12

# 3. Install dependencies
uv pip install -r requirements.txt

# 4. Double-click "Laomao's TTS Toolbox.app" in the project root; models download automatically on first run
```

> On slow networks, set the Hugging Face mirror to speed up downloads: `export HF_ENDPOINT="https://hf-mirror.com"`
>
> The repository does **not** include model weights or a virtual environment; `models/`, `voices/saved/`, and `.venv/` are generated locally at runtime and are not distributed with the code.

## Start / Stop

- **Start**: double-click `老猫的TTS工具箱.app` (Laomao's TTS Toolbox.app) in the project root. If it is already running, the page simply opens without launching a duplicate. The browser opens automatically once the backend is ready, with no terminal window.
- **Stop**: click the red power button at the top-right of the web page (this exits the entire backend process), or run `pkill -f "uvicorn server:app"` in a terminal.

You can also start it manually from the command line:

```bash
cd "<project-dir>/qwen3-mlx-webui/app"
export HF_ENDPOINT="https://hf-mirror.com"
.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 7860
```

## Access URLs

- Local: `http://127.0.0.1:7860/`
- LAN devices (phones/tablets): `http://<Mac LAN IP>:7860/`. They must be on the same Wi-Fi as the Mac, and Python must be allowed for inbound connections in the macOS firewall.

## Models

Model weights are stored outside the project directory at `~/.cache/huggingface/hub/` and downloaded automatically on first run. The MLX quantized versions used are:

- `mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit`
- `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit`
- `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit`
- `mlx-community/whisper-small-mlx-q4` (reference-audio transcription)

The "Check for Updates" button in the top bar checks online and pulls the latest models locally. **Updating models does not affect your saved cloned voices**; they are stored separately under `voices/saved/`.

## Directory Structure

```
Laomao TTS/
├── 老猫的TTS工具箱.app        # Launcher (starts the backend and opens the browser; self-locating and portable)
├── cleanup.sh                # Full cleanup script
├── README.md / README.ch.md  # English and Chinese docs
├── assets/                   # App icons and other resources
└── qwen3-mlx-webui/
    └── app/
        ├── server.py         # FastAPI backend (entry point)
        ├── requirements.txt  # Dependency list
        ├── static/           # Frontend HTML / JS / CSS
        ├── models/           # Model symlinks (runtime; point to the HF cache)
        ├── voices/           # Cloned voices (runtime; not distributed)
        └── outputs/          # Generated audio output (runtime)
```

## Full Cleanup

Run `cleanup.sh` in the project root (add `--with-uv` to also remove the uv toolchain). The model cache lives at `~/.cache/huggingface/`; delete it manually for a complete cleanup.

## Credits and Sources

This project is built on top of Blizaine's open-source WebUI (Chinese localization, feature extensions, and launcher packaging):

- <https://github.com/Blizaine/Qwen3-TTS-MLX-WebUI-Enhanced>
- <https://github.com/Blizaine/qwen3-tts-apple-silicon>

Inference framework: [mlx-audio](https://github.com/Blaizzy/mlx-audio)

The model weights are copyrighted by the Alibaba Cloud / Qwen team. The MLX quantized versions come from [mlx-community](https://huggingface.co/mlx-community). Weights are not distributed with this repository and download automatically on first run.

## License and Disclaimer

- The upstream repositories ship without a LICENSE; this project is intended solely for personal learning and technical research. If you believe any content infringes your rights, please contact us and it will be handled promptly.
- Model weights are governed by their respective publishers' licenses. For commercial use, comply with the relevant terms of Qwen and mlx-community.
