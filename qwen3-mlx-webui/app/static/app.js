/**
 * 老猫的TTS工具箱
 * Retro-Futuristic Audio Lab Interface
 */

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    baseUrl: window.location.origin,
    endpoints: {
        health: '/health',
        modelsHealth: '/health/models',
        customVoice: {
            generate: '/api/v1/custom-voice/generate',
            speakers: '/api/v1/custom-voice/speakers',
            languages: '/api/v1/custom-voice/languages'
        },
        voiceDesign: {
            generate: '/api/v1/voice-design/generate'
        },
        base: {
            clone: '/api/v1/base/clone',
            cloneStream: '/api/v1/base/clone/stream',
            createPrompt: '/api/v1/base/create-prompt',
            generateWithPrompt: '/api/v1/base/generate-with-prompt',
            generateWithPromptStream: '/api/v1/base/generate-with-prompt/stream',
            uploadRefAudio: '/api/v1/base/upload-ref-audio',
            saveVoice: '/api/v1/base/save-voice',
            transcribe: '/api/v1/base/transcribe',
            prompts: '/api/v1/base/prompts',
            cacheStats: '/api/v1/base/cache/stats',
            cacheClear: '/api/v1/base/cache/clear',
            unloadModels: '/api/v1/base/unload-models',
            shutdown: '/api/v1/base/shutdown',
            checkUpdates: '/api/v1/base/check-updates'
        }
    },
    streaming: {
        enabled: true,
        threshold: 500,  // Use streaming for text longer than this
        chunkSize: 500,  // Characters per chunk
        useSeed: true    // Use consistent seed across chunks for voice stability
    }
};

// ============================================
// API DOCUMENTATION CONTENT
// ============================================
const API_DOCS = {
    'custom-voice': {
        title: 'Custom Voice API',
        description: 'Generate speech using one of 9 preset speakers. Supports emotional control via style instructions and multiple languages.',
        endpoint: {
            method: 'POST',
            path: '/api/v1/custom-voice/generate'
        },
        docsAnchor: '#/custom-voice/generate_custom_voice_api_v1_custom_voice_generate_post',
        requestHeaders: [
            { name: 'Content-Type', value: 'application/json', description: 'Request body format' },
            { name: 'X-API-Key', value: 'your-api-key', description: 'API authentication key' }
        ],
        requestParams: [
            { name: 'text', type: 'string', required: true, description: 'Text to synthesize' },
            { name: 'speaker', type: 'string', required: true, description: 'Name of the speaker' },
            { name: 'language', type: 'string', required: false, description: 'Language code or "Auto"' },
            { name: 'instruct', type: 'string', required: false, description: 'Style/emotion instruction' },
            { name: 'speed', type: 'number', required: false, description: 'Speech speed (0.5 to 2.0)' },
            { name: 'response_format', type: 'string', required: false, description: 'Audio format ("base64" or "float")' }
        ],
        requestExample: {
            text: 'Hello, welcome to the Lao Mao TTS Toolbox!',
            language: 'English',
            speaker: 'Ryan',
            instruct: 'Speak cheerfully with energy',
            speed: 1.0,
            response_format: 'base64'
        },
        responseExample: {
            audio: '<base64_encoded_audio_data>',
            sample_rate: 24000
        },
        responseHeaders: [
            { name: 'X-Audio-Duration', description: 'Duration of generated audio in seconds' },
            { name: 'X-RTF', description: 'Real-time factor (generation_time / audio_duration)' },
            { name: 'X-Generation-Time', description: 'Time taken to generate audio in seconds' }
        ],
        curlExample: `curl -X POST "{{baseUrl}}/api/v1/custom-voice/generate" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: your-api-key" \\
  -d '{
    "text": "Hello, welcome to the demo!",
    "language": "English",
    "speaker": "Ryan",
    "instruct": "Speak cheerfully",
    "speed": 1.0,
    "response_format": "base64"
  }'`
    },
    'voice-design': {
        title: 'Voice Design API',
        description: 'Create custom voices using natural language descriptions. Describe the voice characteristics you want (age, gender, accent, emotion, etc.).',
        endpoint: {
            method: 'POST',
            path: '/api/v1/voice-design/generate'
        },
        docsAnchor: '#/voice-design/generate_voice_design_api_v1_voice_design_generate_post',
        requestHeaders: [
            { name: 'Content-Type', value: 'application/json', description: 'Request body format' },
            { name: 'X-API-Key', value: 'your-api-key', description: 'API authentication key' }
        ],
        requestParams: [
            { name: 'text', type: 'string', required: true, description: 'Text to synthesize' },
            { name: 'instruct', type: 'string', required: true, description: 'Voice description prompt' },
            { name: 'language', type: 'string', required: false, description: 'Language code or "Auto"' },
            { name: 'speed', type: 'number', required: false, description: 'Speech speed (0.5 to 2.0)' },
            { name: 'response_format', type: 'string', required: false, description: 'Audio format ("base64" or "float")' }
        ],
        requestExample: {
            text: 'Welcome to the future of voice synthesis.',
            language: 'English',
            instruct: 'A warm, professional female voice with a slight British accent, speaking confidently and clearly',
            speed: 1.0,
            response_format: 'base64'
        },
        responseExample: {
            audio: '<base64_encoded_audio_data>',
            sample_rate: 24000
        },
        responseHeaders: [
            { name: 'X-Audio-Duration', description: 'Duration of generated audio in seconds' },
            { name: 'X-RTF', description: 'Real-time factor (generation_time / audio_duration)' },
            { name: 'X-Generation-Time', description: 'Time taken to generate audio in seconds' }
        ],
        curlExample: `curl -X POST "{{baseUrl}}/api/v1/voice-design/generate" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: your-api-key" \\
  -d '{
    "text": "Welcome to the future of voice synthesis.",
    "language": "English",
    "instruct": "A warm, professional female voice with clear enunciation",
    "speed": 1.0,
    "response_format": "base64"
  }'`
    },
    'voice-clone': {
        title: 'Voice Clone API',
        description: 'Clone any voice from a reference audio sample. Choose a method below:',
        subTabs: [
            {
                id: 'vc-clone',
                label: 'Clone (Base)',
                title: 'Voice Clone API',
                description: 'Clone any voice from a reference audio sample. Provide the audio and transcript to generate new speech in that voice.',
                endpoint: {
                    method: 'POST',
                    path: '/api/v1/base/clone'
                },
                docsAnchor: '#/base/clone_voice_api_v1_base_clone_post',
                requestHeaders: [
                    { name: 'Content-Type', value: 'application/json', description: 'Request body format' },
                    { name: 'X-API-Key', value: 'your-api-key', description: 'API authentication key' }
                ],
                requestParams: [
                    { name: 'text', type: 'string', required: true, description: 'Text to synthesize' },
                    { name: 'ref_audio_base64', type: 'string', required: true, description: 'Reference audio (base64 encoded)' },
                    { name: 'ref_text', type: 'string', required: false, description: 'Transcript of reference audio (required if x_vector_only_mode is false)' },
                    { name: 'language', type: 'string', required: false, description: 'Language code or "Auto"' },
                    { name: 'x_vector_only_mode', type: 'boolean', required: false, description: 'Use X-vector only (no transcript)' },
                    { name: 'speed', type: 'number', required: false, description: 'Speech speed (0.5 to 2.0)' },
                    { name: 'response_format', type: 'string', required: false, description: 'Audio format' }
                ],
                requestExample: {
                    text: 'This is my cloned voice speaking new words.',
                    language: 'English',
                    ref_audio_base64: '<base64_encoded_reference_audio>',
                    ref_text: 'The original text spoken in the reference audio.',
                    x_vector_only_mode: false,
                    speed: 1.0,
                    response_format: 'base64'
                },
                responseExample: {
                    audio: '<base64_encoded_audio_data>',
                    sample_rate: 24000
                },
                responseHeaders: [
                    { name: 'X-Audio-Duration', description: 'Duration of generated audio in seconds' },
                    { name: 'X-RTF', description: 'Real-time factor (generation_time / audio_duration)' },
                    { name: 'X-Cache-Status', description: 'Whether the prompt was cached (HIT/MISS)' }
                ],
                curlExample: `curl -X POST "{{baseUrl}}/api/v1/base/clone" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: your-api-key" \\
  -d '{
    "text": "This is my cloned voice.",
    "language": "English",
    "ref_audio_base64": "<base64_audio>",
    "ref_text": "Reference text here",
    "x_vector_only_mode": false,
    "speed": 1.0,
    "response_format": "base64"
  }'`
            },
            {
                id: 'vc-upload',
                label: 'Upload Audio',
                title: 'Upload Reference Audio',
                description: 'Upload an audio file to get its base64 string. Use this if you want to use a file instead of raw base64.',
                endpoint: { method: 'POST', path: '/api/v1/base/upload-ref-audio' },
                docsAnchor: '#/base/upload_reference_audio_api_v1_base_upload_ref_audio_post',
                requestHeaders: [
                    { name: 'Content-Type', value: 'multipart/form-data', description: 'File upload' },
                    { name: 'X-API-Key', value: 'your-api-key', description: 'API authentication key' }
                ],
                requestParams: [
                    { name: 'file', type: 'file', required: true, description: 'Audio file to upload (WAV, MP3, etc.)' }
                ],
                responseExample: {
                    filename: 'my_voice.wav',
                    content_type: 'audio/wav',
                    audio_base64: '<base64_encoded_string>',
                    message: 'File uploaded and encoded successfully'
                },
                curlExample: `curl -X POST "{{baseUrl}}/api/v1/base/upload-ref-audio" \\
  -H "X-API-Key: your-api-key" \\
  -F "file=@/path/to/your/audio.wav"`
            },
            {
                id: 'vc-create-prompt',
                label: 'Create Prompt',
                title: 'Create Reusable Prompt',
                description: 'Create a cached prompt from reference audio for faster subsequent generations.',
                endpoint: { method: 'POST', path: '/api/v1/base/create-prompt' },
                requestExample: {
                    ref_audio_base64: '<base64_encoded_reference_audio>',
                    ref_text: 'The original text spoken in the reference audio.',
                    x_vector_only_mode: false
                },
                responseExample: {
                    prompt_id: 'abc123-def456-ghi789'
                }
            },
            {
                id: 'vc-gen-prompt',
                label: 'Use Prompt',
                title: 'Generate with Saved Prompt',
                description: 'Generate speech using a previously saved voice prompt.',
                endpoint: { method: 'POST', path: '/api/v1/base/generate-with-prompt' },
                requestExample: {
                    text: 'Text to synthesize with the saved voice.',
                    language: 'English',
                    prompt_id: 'abc123-def456-ghi789',
                    response_format: 'base64'
                }
            }
        ]
    },
    'settings': {
        title: 'Health & Cache APIs',
        description: 'Monitor server health, model status, and manage the voice prompt cache.',
        endpoint: {
            method: 'GET',
            path: '/health'
        },
        requestExample: null,
        responseExample: {
            status: 'healthy',
            version: '1.0.0',
            timestamp: '2024-01-01T00:00:00Z'
        },
        additionalEndpoints: [
            {
                title: 'Models Health',
                endpoint: { method: 'GET', path: '/health/models' },
                responseExample: {
                    custom_voice_loaded: true,
                    voice_design_loaded: true,
                    base_loaded: true
                }
            },
            {
                title: 'Cache Statistics',
                endpoint: { method: 'GET', path: '/api/v1/base/cache/stats' },
                responseExample: {
                    enabled: true,
                    size: 5,
                    max_size: 100,
                    hit_rate_percent: 75.5,
                    total_requests: 120
                }
            },
            {
                title: 'Clear Cache',
                endpoint: { method: 'POST', path: '/api/v1/base/cache/clear' },
                responseExample: {
                    message: 'Cache cleared successfully'
                }
            }
        ],
        curlExample: `# Check server health
curl "{{baseUrl}}/health"

# Check models status
curl "{{baseUrl}}/health/models"

# Get cache statistics
curl "{{baseUrl}}/api/v1/base/cache/stats" \\
  -H "X-API-Key: your-api-key"

# Clear cache
curl -X POST "{{baseUrl}}/api/v1/base/cache/clear" \\
  -H "X-API-Key: your-api-key"`
    }
};

// Speaker data (fallback if API fails)
const SPEAKERS = [
    { name: 'Vivian', description: 'Bright, slightly edgy young female voice', descriptionZh: '明亮、略带个性的年轻女声', native_language: 'Chinese' },
    { name: 'Serena', description: 'Warm, gentle young female voice', descriptionZh: '温柔亲切的年轻女声', native_language: 'Chinese' },
    { name: 'Uncle_Fu', description: 'Seasoned male voice with a low, mellow timbre', descriptionZh: '低沉醇厚的成熟男声', native_language: 'Chinese' },
    { name: 'Dylan', description: 'Youthful Beijing male voice, clear and natural', descriptionZh: '清亮自然的北京青年男声', native_language: 'Chinese' },
    { name: 'Eric', description: 'Lively Chengdu male voice with husky brightness', descriptionZh: '活泼带沙哑感的成都男声', native_language: 'Chinese' },
    { name: 'Ryan', description: 'Dynamic male voice with strong rhythmic drive', descriptionZh: '富有节奏张力的活力男声', native_language: 'English' },
    { name: 'Aiden', description: 'Sunny American male voice with clear midrange', descriptionZh: '音色明亮通透的美式男声', native_language: 'English' },
    { name: 'Ono_Anna', description: 'Playful Japanese female voice, light and nimble', descriptionZh: '轻快灵动的日语女声', native_language: 'Japanese' },
    { name: 'Sohee', description: 'Warm Korean female voice with rich emotion', descriptionZh: '情感饱满的温暖韩语女声', native_language: 'Korean' }
];

// Recording prompts for voice cloning (what users should read aloud)
const RECORDING_PROMPTS = {
    en: "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is perfect for voice sampling.",
    'zh-cn': "今天天气真不错，阳光明媚，微风习习。我喜欢在这样的日子里散步，感受大自然的美好。"
};

// ============================================
// INTERNATIONALIZATION
// ============================================
const i18n = {
    en: {
        // Header
        title: '老猫的TTS工具箱',
        subtitle: '老猫出品',
        // Tabs
        customVoice: 'Custom Voice',
        voiceDesign: 'Voice Design',
        voiceClone: 'Voice Clone',
        settings: 'Settings',
        // Custom Voice
        cvTitle: 'Custom Voice',
        cvDesc: 'Generate speech using 9 preset speakers with emotional control and style instructions.',
        textToSynth: 'Text to Synthesize',
        textPlaceholder: 'Hello, welcome to the Lao Mao TTS Toolbox! This is a demonstration of AI-powered text-to-speech technology.',
        language: 'Language',
        selectSpeaker: 'Select Speaker',
        myCloneVoices: 'My Clone Voices',
        cloneVoiceTag: 'Clone',
        styleInstruction: 'Style Instruction (Optional)',
        stylePlaceholder: 'e.g., Speak cheerfully. Calm and soothing...',
        speed: 'Speed',
        generateSpeech: 'Generate Speech',
        generatedAudio: 'Generated Audio',
        genTime: 'Gen Time',
        duration: 'Duration',
        rtf: 'RTF',
        // Voice Design
        vdTitle: 'Voice Design',
        vdDesc: 'Create custom voices using natural language descriptions.',
        voiceDescription: 'Voice Description',
        voiceDescPlaceholder: 'Describe the voice you want to create...',
        examplePrompts: 'Example Prompts',
        // Voice Clone
        vcTitle: 'Voice Clone',
        vcDesc: 'Clone any voice from a reference audio sample.',
        refAudio: 'Reference Audio',
        uploadZoneText: 'Drop audio file here or click to upload',
        uploadZoneHint: 'Supports WAV, MP3, FLAC (max 5MB)',
        refTranscript: 'Reference Transcript',
        refTranscriptPlaceholder: 'Enter the exact text spoken in the reference audio...',
        xVectorMode: 'X-Vector Only Mode',
        xVectorHint: 'Skip text alignment (faster but lower quality)',
        savedPrompts: 'Saved Voice Prompts',
        createPrompt: 'Create Prompt',
        cacheStatus: 'Cache Status',
        startRecording: 'Start Recording',
        stopRecording: 'Stop Recording',
        recording: 'Recording...',
        recordedAudio: 'Recorded Audio',
        recordingComplete: 'Recording complete!',
        recordingStarted: 'Recording started...',
        microphoneError: 'Could not access microphone',
        readAloud: '📖 Read this text aloud:',
        recordingTip: '💡 Speak clearly and naturally at your normal pace',
        // Settings
        settingsTitle: 'Settings',
        settingsDesc: 'Configure API access and view server status.',
        apiConfig: 'API Configuration',
        apiKey: 'API Key',
        saveApiKey: 'Save API Key',
        serverStatus: 'Server Status',
        refreshStatus: 'Refresh',
        customVoiceModel: 'CustomVoice Model',
        voiceDesignModel: 'VoiceDesign Model',
        baseModel: 'Base Model',
        cacheStats: 'Cache Statistics',
        refreshCache: 'Refresh',
        clearCache: 'Clear Cache',
        enabled: 'Enabled',
        size: 'Size',
        hitRate: 'Hit Rate',
        requests: 'Requests',
        apiDocs: 'API Documentation',
        // Toast messages
        generating: 'Generating audio...',
        generated: 'Audio generated successfully!',
        error: 'Error',
        apiKeySaved: 'API key saved',
        cacheCleared: 'Cache cleared successfully',
        noText: 'Please enter text to synthesize',
        noApiKey: 'Please set your API key in Settings',
        noVoiceDesc: 'Please enter a voice description',
        noRefAudio: 'Please upload reference audio or select a saved prompt',
        noRefText: 'Please enter the reference text or enable X-Vector Only mode',
        // Extra UI strings
        cvDesc: 'Generate speech using 9 preset speakers with emotional control and style instructions',
        vdDesc: 'Design a custom voice using natural language descriptions — describe the voice you want to hear',
        vcDesc: 'Clone any voice from a reference audio sample and generate new speech',
        settingsDesc: 'Configure API authentication, view server status, and manage voice cache',
        genTime: 'Generation Time',
        audioDuration: 'Audio Duration',
        cache: 'Cache',
        examplePrompts: 'Example Voice Designs (click to use)',
        vdGenerate: 'Generate Voice Design',
        vcGenerate: 'Clone Voice & Generate',
        clonedOutput: 'Cloned Voice Output',
        uploadFile: 'Upload File',
        microphone: 'Microphone',
        transcribe: 'Auto-Transcribe',
        refText: 'Reference Text (transcript of the audio)',
        refTextPlaceholder: 'Enter the exact words spoken in the reference audio, or use Auto-Transcribe...',
        xVectorLabel: 'X-Vector Only Mode (no transcript needed, lower quality)',
        voiceName: 'Voice Name (Optional)',
        voiceNamePlaceholder: 'e.g., Morgan Freeman, British Narrator, My Voice...',
        saveLibrary: 'Save to Library (Optional)',
        saveLibraryHint: 'Save this voice to the list below for faster reuse later. Not required for immediate generation.',
        savedVoices: 'Saved Voices',
        selectSavedVoice: '-- Select a saved voice --',
        deleteVoice: 'Delete selected voice',
        vcCardTitle: 'Generate with Cloned Voice',
        streamingMode: 'Streaming Mode',
        streamingHint: 'Streaming: Audio plays as it generates, unlimited length, may have chunk artifacts',
        singleHint: 'Single output: Complete audio, consistent quality, 2000 char limit',
        unlimited: 'unlimited',
        yourApiKey: 'Your API Key',
        apiKeyPlaceholder: 'Enter your API key...',
        apiKeyHint: 'Required for all API requests. Stored locally in your browser.',
        showHide: 'Show/Hide',
        refreshStatus: 'Refresh Status',
        voiceCache: 'Voice Cache',
        cacheEnabled: 'Status',
        cacheSize: 'Size',
        cacheHitRate: 'Hit Rate',
        cacheRequests: 'Total Requests',
        apiInfoDesc: 'Access the full API documentation and interactive testing tools.',
        apiReference: 'API Reference',
        close: 'Close',
        checking: 'Checking...',
        connecting: 'Connecting...',
        offline: 'Offline',
        online: 'Online',
        checkUpdates: 'Check model updates',
        checkingUpdates: 'Checking for updates…',
        updatesUpToDate: 'Models are up to date',
        updatesApplied: 'Model updates downloaded and applied',
        updatesError: 'Update check failed',
        loaded: 'Loaded',
        notLoaded: 'Not Loaded',
        unloadModels: 'Unload Models · Free Memory',
        modelsUnloaded: 'Models unloaded, memory released',
        shutdownBackend: 'Stop Backend Service',
        shutdownConfirm: 'Stop the whole backend process? The page will close. Restart by double-clicking the launcher script on the desktop.',
        backendShuttingDown: 'Backend is shutting down…',
        backendStopped: 'Backend stopped. Restart with the launcher script.',
        backendClosed: 'Backend stopped. You can close this tab; restart by double-clicking the launcher.',
        enabled: 'Enabled',
        disabled: 'Disabled',
        saving: 'Saving...',
        saveLibraryBtn: 'Save to Voice Library',
        downloadAudio: '⬇ Save',
        downloadAudioTitle: 'Save this audio as a WAV file',
        audioSaved: 'Audio saved.',
        noAudioToSave: 'No audio to save yet.',
        saveNamePlaceholder: 'Name this voice...',
        transcribing: 'Transcribing...',
        whisperLoading: 'Loading Whisper model (first time may take a moment)...',
        transcriptionComplete: 'Transcription complete',
        transcriptionFailed: 'Transcription failed',
        autoTranscribe: 'Auto-Transcribe',
        copied: 'Copied!',
        copy: 'Copy',
        // Extra toast / status
        genComplete: 'Generation complete!',
        cvGenerated: 'Audio generated successfully!',
        vdGenerated: 'Voice design generated successfully!',
        vcGenerated: 'Voice cloned successfully!',
        cacheClearedOk: 'Cache cleared successfully',
        cacheClearFailed: 'Failed to clear cache',
        usingSavedVoice: 'Using saved voice for generation',
        voiceDeleted: 'Voice deleted',
        deleteVoiceFailed: 'Failed to delete voice',
        voiceNameRequired: 'Please enter a name for this voice',
        noAudioToSave: 'No generated audio to save',
        voiceSavedFmt: 'Voice "{name}" saved to library!',
        audioTranscribedOk: 'Audio transcribed successfully!',
        uploadedOk: 'Audio uploaded successfully',
        processFailed: 'Failed to process audio file',
        needAudioFile: 'Please upload an audio file',
        fileTooLarge: 'File too large (max 5MB)',
        copyFailed: 'Failed to copy to clipboard',
        needUploadAudio: 'Please upload reference audio',
        needRecordAudio: 'Please record reference audio',
        needUploadFirst: 'Please upload reference audio first',
        needRecordFirst: 'Please record reference audio first',
        needUploadOrRecord: 'Please upload or record audio first',
        savedPromptUsed: 'Generated with saved prompt!',
        // API docs panel labels
        apiRequestHeaders: 'Request Headers',
        apiRequestParams: 'Request Parameters',
        apiName: 'Name',
        apiType: 'Type',
        apiRequired: 'Required',
        apiDescription: 'Description',
        apiYes: 'YES',
        apiNo: 'NO',
        apiRequestBody: 'Request Body Example',
        apiResponse: 'Response Example',
        apiResponseHeaders: 'Response Headers',
        apiCurl: 'cURL Example',
        playing: 'Playing...',
        playingChunks: 'Playing... ({n} chunks)',
        streamingChunk: 'Streaming chunk {cur}/{total}...',
        paused: 'Paused',
        langAuto: 'Auto Detect', langChinese: 'Chinese', langEnglish: 'English', langJapanese: 'Japanese', langKorean: 'Korean', langGerman: 'German', langFrench: 'French', langRussian: 'Russian', langPortuguese: 'Portuguese', langSpanish: 'Spanish', langItalian: 'Italian',
        qiHappy: 'Happy 😊', qiCalm: 'Calm 😌', qiExcited: 'Excited 🎉', qiSerious: 'Serious 🧐', qiSoft: 'Soft 🌸',
        vdExBritish: 'Confident British Woman', vdExRadio: 'Late-night Radio Host', vdExYoung: 'Energetic Young Man', vdExGrandma: 'Wise Grandmother', vdExAI: 'AI Assistant', vdExAnime: 'Anime Girl',
        vdTextPlaceholder: 'Enter the text you want the designed voice to speak...',
        vcTextPlaceholder: 'Enter what you want the cloned voice to say...',
        voiceFallback: 'Voice '
    },
    'zh-cn': {
        // Header
        title: '老猫的TTS工具箱',
        subtitle: '老猫出品',
        // Tabs
        customVoice: '自定义语音',
        voiceDesign: '语音设计',
        voiceClone: '语音克隆',
        settings: '设置',
        // Custom Voice
        cvTitle: '自定义语音',
        cvDesc: '使用9个预设角色生成语音，支持情感控制和风格指令。',
        textToSynth: '待合成文本',
        textPlaceholder: '你好，欢迎来到老猫的TTS工具箱！这是一个AI驱动的文本转语音技术演示。',
        language: '语言',
        selectSpeaker: '选择角色',
        myCloneVoices: '我的克隆语音',
        cloneVoiceTag: '克隆',
        styleInstruction: '风格指令（可选）',
        stylePlaceholder: '例如：开心地说话，平静舒缓...',
        speed: '语速',
        generateSpeech: '生成语音',
        generatedAudio: '生成的音频',
        genTime: '生成时间',
        duration: '时长',
        rtf: '实时因子',
        // Voice Design
        vdTitle: '语音设计',
        vdDesc: '使用自然语言描述创建自定义语音。',
        voiceDescription: '语音描述',
        voiceDescPlaceholder: '描述你想创建的语音...',
        examplePrompts: '示例提示',
        // Voice Clone
        vcTitle: '语音克隆',
        vcDesc: '从参考音频样本克隆任意语音。',
        refAudio: '参考音频',
        uploadZoneText: '拖放音频文件到此处或点击上传',
        uploadZoneHint: '支持 WAV, MP3, FLAC（最大5MB）',
        refTranscript: '参考文本',
        refTranscriptPlaceholder: '输入参考音频中的准确文本内容...',
        xVectorMode: '仅X向量模式',
        xVectorHint: '跳过文本对齐（更快但质量较低）',
        savedPrompts: '已保存的语音提示',
        createPrompt: '创建提示',
        cacheStatus: '缓存状态',
        startRecording: '开始录音',
        stopRecording: '停止录音',
        recording: '录音中...',
        recordedAudio: '录制的音频',
        recordingComplete: '录音完成！',
        recordingStarted: '开始录音...',
        microphoneError: '无法访问麦克风',
        readAloud: '📖 请朗读以下文字：',
        recordingTip: '💡 请用正常语速清晰自然地朗读',
        // Settings
        settingsTitle: '设置',
        settingsDesc: '配置API访问并查看服务器状态。',
        apiConfig: 'API配置',
        apiKey: 'API密钥',
        saveApiKey: '保存API密钥',
        serverStatus: '服务器状态',
        refreshStatus: '刷新',
        customVoiceModel: '自定义语音模型',
        voiceDesignModel: '语音设计模型',
        baseModel: '基础模型',
        cacheStats: '缓存统计',
        refreshCache: '刷新',
        clearCache: '清除缓存',
        enabled: '状态',
        size: '大小',
        hitRate: '命中率',
        requests: '请求数',
        apiDocs: 'API文档',
        // Toast messages
        generating: '正在生成音频...',
        generated: '音频生成成功！',
        error: '错误',
        apiKeySaved: 'API密钥已保存',
        cacheCleared: '缓存已清除',
        noText: '请输入待合成的文本',
        noApiKey: '请在设置中设置API密钥',
        noVoiceDesc: '请输入语音描述',
        noRefAudio: '请上传参考音频或选择已保存的提示',
        noRefText: '请输入参考文本或启用仅X向量模式',
        // 补充界面文案
        cvDesc: '使用 9 个预设角色生成语音，支持情感控制和风格指令',
        vdDesc: '用自然语言描述打造自定义语音——描述你想听到的声音',
        vcDesc: '从参考音频样本克隆任意语音并生成新的语音',
        settingsDesc: '配置 API 鉴权、查看服务器状态并管理语音缓存',
        genTime: '生成时间',
        audioDuration: '音频时长',
        cache: '缓存',
        examplePrompts: '示例语音设计（点击使用）',
        vdGenerate: '生成语音设计',
        vcGenerate: '克隆语音并生成',
        clonedOutput: '克隆语音输出',
        uploadFile: '上传文件',
        microphone: '麦克风',
        transcribe: '自动转写',
        refText: '参考文本（音频逐字稿）',
        refTextPlaceholder: '输入参考音频中的准确文字，或使用自动转写...',
        xVectorLabel: '仅 X 向量模式（无需逐字稿，质量较低）',
        voiceName: '语音名称（可选）',
        voiceNamePlaceholder: '例如：摩根·弗里曼、英文旁白、我的声音...',
        saveLibrary: '存入语音库（可选）',
        saveLibraryHint: '将此语音保存到下方列表，方便以后快速复用；立即生成时无需保存。',
        savedVoices: '已保存的语音',
        selectSavedVoice: '-- 选择已保存的语音 --',
        deleteVoice: '删除所选语音',
        vcCardTitle: '用克隆语音生成',
        streamingMode: '流式模式',
        streamingHint: '流式：边生成边播放，长度不限，可能存在分片瑕疵',
        singleHint: '单次输出：完整音频，质量一致，限 2000 字',
        unlimited: '不限',
        yourApiKey: '你的 API 密钥',
        apiKeyPlaceholder: '输入你的 API 密钥...',
        apiKeyHint: '所有 API 请求都需要；仅保存在本地浏览器中。',
        showHide: '显示/隐藏',
        refreshStatus: '刷新状态',
        voiceCache: '语音缓存',
        cacheEnabled: '状态',
        cacheSize: '大小',
        cacheHitRate: '命中率',
        cacheRequests: '总请求数',
        apiInfoDesc: '查看完整 API 文档与在线调试工具。',
        apiReference: 'API 参考',
        close: '关闭',
        checking: '检测中...',
        connecting: '连接中...',
        offline: '离线',
        online: '在线',
        checkUpdates: '检查模型更新',
        checkingUpdates: '正在检查更新…',
        updatesUpToDate: '模型已是最新',
        updatesApplied: '模型更新已下载并应用',
        updatesError: '检查更新失败',
        loaded: '已加载',
        notLoaded: '未加载',
        unloadModels: '卸载模型 · 释放内存',
        modelsUnloaded: '已卸载模型，内存已释放',
        shutdownBackend: '关停后端服务',
        shutdownConfirm: '确定要彻底关停整个后端进程吗？页面会随之关闭；重新启动请双击桌面的启动脚本。',
        backendShuttingDown: '后端正在关停…',
        backendStopped: '后端已停止，可双击启动脚本重新拉起。',
        backendClosed: '后端已停止，可直接关闭本标签页；需要时双击 App 重新拉起。',
        enabled: '已启用',
        disabled: '已停用',
        saving: '保存中...',
        saveLibraryBtn: '存入语音库',
        downloadAudio: '⬇ 保存',
        downloadAudioTitle: '将这段音频保存为 WAV 文件',
        audioSaved: '音频已保存。',
        noAudioToSave: '还没有可保存的音频。',
        saveNamePlaceholder: '为这个语音命名...',
        transcribing: '转写中...',
        whisperLoading: '正在加载 Whisper 模型（首次可能需要片刻）...',
        transcriptionComplete: '转写完成',
        transcriptionFailed: '转写失败',
        autoTranscribe: '自动转写',
        copied: '已复制！',
        copy: '复制',
        // 补充提示与状态
        genComplete: '生成完成！',
        cvGenerated: '音频生成成功！',
        vdGenerated: '语音设计生成成功！',
        vcGenerated: '语音克隆成功！',
        cacheClearedOk: '缓存已清除',
        cacheClearFailed: '清除缓存失败',
        usingSavedVoice: '将使用已保存的语音生成',
        voiceDeleted: '语音已删除',
        deleteVoiceFailed: '删除语音失败',
        voiceNameRequired: '请为这个语音输入名称',
        noAudioToSave: '暂无可保存的音频',
        voiceSavedFmt: '语音「{name}」已存入语音库！',
        audioTranscribedOk: '音频转写成功！',
        uploadedOk: '音频上传成功',
        processFailed: '音频文件处理失败',
        needAudioFile: '请上传音频文件',
        fileTooLarge: '文件过大（最大 5MB）',
        copyFailed: '复制到剪贴板失败',
        needUploadAudio: '请上传参考音频',
        needRecordAudio: '请录制参考音频',
        needUploadFirst: '请先上传参考音频',
        needRecordFirst: '请先录制参考音频',
        needUploadOrRecord: '请先上传或录制音频',
        savedPromptUsed: '已使用已保存的提示生成！',
        // API 文档面板标签
        apiRequestHeaders: '请求头',
        apiRequestParams: '请求参数',
        apiName: '名称',
        apiType: '类型',
        apiRequired: '必填',
        apiDescription: '说明',
        apiYes: '是',
        apiNo: '否',
        apiRequestBody: '请求体示例',
        apiResponse: '响应示例',
        apiResponseHeaders: '响应头',
        apiCurl: 'cURL 示例',
        playing: '播放中...',
        playingChunks: '播放中...（{n} 个分片）',
        streamingChunk: '流式分片 {cur}/{total}...',
        paused: '已暂停',
        langAuto: '自动检测', langChinese: '中文', langEnglish: '英文', langJapanese: '日文', langKorean: '韩文', langGerman: '德文', langFrench: '法文', langRussian: '俄文', langPortuguese: '葡萄牙文', langSpanish: '西班牙文', langItalian: '意大利文',
        qiHappy: '开心 😊', qiCalm: '平静 😌', qiExcited: '兴奋 🎉', qiSerious: '严肃 🧐', qiSoft: '温柔 🌸',
        vdExBritish: '自信的英式女声', vdExRadio: '深夜电台主播', vdExYoung: '活力青年男声', vdExGrandma: '慈祥老奶奶', vdExAI: 'AI 助手', vdExAnime: '动漫少女',
        vdTextPlaceholder: '输入你希望设计出的语音朗读的内容……',
        vcTextPlaceholder: '输入你希望克隆语音朗读的内容……',
        voiceFallback: '语音 '
    }
};

// ============================================
// STREAMING AUDIO PLAYER
// ============================================

/**
 * StreamingAudioPlayer - Plays audio chunks as they arrive for real-time TTS
 */
class StreamingAudioPlayer {
    constructor(prefix) {
        this.prefix = prefix;
        this.audioContext = null;
        this.audioQueue = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSource = null;
        this.nextStartTime = 0;
        this.allBuffers = [];  // Store decoded AudioBuffers for combining
        this.totalChunks = 0;
        this.receivedChunks = 0;
        this.startTime = 0;
        this.sampleRate = 24000;
        this.totalDuration = 0;
        this.playbackStartTime = 0;  // When playback actually started
        this.playedDuration = 0;     // Duration of audio already played
        this.pausedAtPosition = 0;   // Position when paused
        this.progressInterval = null;
        this.waveformAnimationFrame = null;
        this.playPauseHandler = null;  // Store handler for cleanup
    }

    async init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
        this.audioQueue = [];
        this.allBuffers = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.nextStartTime = 0;
        this.receivedChunks = 0;
        this.totalDuration = 0;
        this.playbackStartTime = 0;
        this.playedDuration = 0;
        this.pausedAtPosition = 0;
        this.startTime = performance.now();

        // Show streaming progress UI, hide standard player
        this.showStreamingUI();
    }

    showStreamingUI() {
        const streamingProgress = document.getElementById(`${this.prefix}-streaming-progress`);
        const audioPlayer = document.getElementById(`${this.prefix}-audio-player`);
        const originalWaveform = document.getElementById(`${this.prefix}-waveform`);  // Original static waveform
        const waveformContainer = document.getElementById(`${this.prefix}-streaming-waveform`);
        const playPauseBtn = document.getElementById(`${this.prefix}-streaming-play-pause`);

        console.log('[Streaming UI] showStreamingUI called, prefix:', this.prefix);

        if (streamingProgress) {
            streamingProgress.style.display = 'block';
            streamingProgress.classList.add('playing');
        }
        if (audioPlayer) {
            audioPlayer.style.display = 'none';
        }
        // Hide original waveform during streaming (we use the streaming waveform instead)
        if (originalWaveform) {
            originalWaveform.style.display = 'none';
        }

        // Generate waveform bars
        if (waveformContainer) {
            waveformContainer.innerHTML = '';
            for (let i = 0; i < 40; i++) {
                const bar = document.createElement('div');
                bar.className = 'waveform-bar';
                bar.style.height = `${Math.random() * 20 + 10}px`;
                waveformContainer.appendChild(bar);
            }
        }

        // Set up play/pause button
        if (playPauseBtn) {
            // Remove old handler if exists
            if (this.playPauseHandler) {
                playPauseBtn.removeEventListener('click', this.playPauseHandler);
            }
            // Create and store new handler
            this.playPauseHandler = () => this.togglePlayPause();
            playPauseBtn.addEventListener('click', this.playPauseHandler);
            // Reset button state
            this.updatePlayPauseButton(true);
        }

        // Reset streaming UI
        this.updateStreamingUI(0, 0);
    }

    hideStreamingUI() {
        const streamingProgress = document.getElementById(`${this.prefix}-streaming-progress`);
        const audioPlayer = document.getElementById(`${this.prefix}-audio-player`);
        const originalWaveform = document.getElementById(`${this.prefix}-waveform`);
        const playPauseBtn = document.getElementById(`${this.prefix}-streaming-play-pause`);

        if (streamingProgress) {
            streamingProgress.style.display = 'none';
            streamingProgress.classList.remove('playing');
        }
        if (audioPlayer) {
            audioPlayer.style.display = 'block';
        }
        // Show original waveform again for post-streaming playback
        if (originalWaveform) {
            originalWaveform.style.display = 'flex';
        }

        // Clean up play/pause handler
        if (playPauseBtn && this.playPauseHandler) {
            playPauseBtn.removeEventListener('click', this.playPauseHandler);
            this.playPauseHandler = null;
        }

        // Stop progress updates
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }

        // Stop waveform animation
        this.stopWaveformAnimation();
    }

    updateStreamingUI(currentTime, totalTime) {
        const bar = document.getElementById(`${this.prefix}-streaming-bar`);
        const current = document.getElementById(`${this.prefix}-streaming-current`);
        const total = document.getElementById(`${this.prefix}-streaming-total`);
        const text = document.getElementById(`${this.prefix}-streaming-text`);

        if (bar && totalTime > 0) {
            const percent = Math.min((currentTime / totalTime) * 100, 100);
            bar.style.width = `${percent}%`;
        }

        if (current) {
            current.textContent = this.formatTime(currentTime);
        }

        if (total) {
            total.textContent = totalTime > 0 ? this.formatTime(totalTime) : '--:--';
        }

        if (text && !this.isPaused) {
            if (this.receivedChunks < this.totalChunks) {
                text.textContent = t('streamingChunk').replace('{cur}', this.receivedChunks).replace('{total}', this.totalChunks);
            } else {
                text.textContent = t('playingChunks').replace('{n}', this.receivedChunks);
            }
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    updatePlayPauseButton(isPlaying) {
        const btn = document.getElementById(`${this.prefix}-streaming-play-pause`);
        if (!btn) return;

        const pauseIcon = btn.querySelector('.pause-icon');
        const playIcon = btn.querySelector('.play-icon');

        if (isPlaying) {
            if (pauseIcon) pauseIcon.style.display = 'inline';
            if (playIcon) playIcon.style.display = 'none';
            btn.title = 'Pause';
        } else {
            if (pauseIcon) pauseIcon.style.display = 'none';
            if (playIcon) playIcon.style.display = 'inline';
            btn.title = 'Play';
        }
    }

    async togglePlayPause() {
        if (this.isPaused) {
            await this.resume();
        } else {
            await this.pause();
        }
    }

    async pause() {
        if (this.isPaused || !this.audioContext) return;

        console.log('[Streaming Playback] Pausing...');
        this.isPaused = true;

        // Calculate current position before suspending
        if (this.isPlaying && this.playbackStartTime > 0) {
            const elapsed = this.audioContext.currentTime - this.playbackStartTime;
            this.pausedAtPosition = this.playedDuration + elapsed;
        }

        // Suspend the audio context (pauses all audio)
        await this.audioContext.suspend();

        // Update UI
        this.updatePlayPauseButton(false);
        this.stopWaveformAnimation();

        const streamingProgress = document.getElementById(`${this.prefix}-streaming-progress`);
        if (streamingProgress) {
            streamingProgress.classList.remove('playing');
        }

        // Update status text
        const text = document.getElementById(`${this.prefix}-streaming-text`);
        if (text) {
            text.textContent = t('paused');
        }
    }

    async resume() {
        if (!this.isPaused || !this.audioContext) return;

        console.log('[Streaming Playback] Resuming...');
        this.isPaused = false;

        // Resume audio context
        await this.audioContext.resume();

        // Update UI
        this.updatePlayPauseButton(true);
        this.startWaveformAnimation();

        const streamingProgress = document.getElementById(`${this.prefix}-streaming-progress`);
        if (streamingProgress) {
            streamingProgress.classList.add('playing');
        }
    }

    startWaveformAnimation() {
        if (this.waveformAnimationFrame) return;

        const waveformContainer = document.getElementById(`${this.prefix}-streaming-waveform`);
        if (!waveformContainer) return;

        const bars = waveformContainer.querySelectorAll('.waveform-bar');
        if (bars.length === 0) return;

        const animate = () => {
            if (this.isPaused || !this.isPlaying) {
                bars.forEach(bar => bar.classList.remove('active'));
                return;
            }

            bars.forEach((bar) => {
                const height = Math.random() * 30 + 10;
                bar.style.height = height + 'px';
                bar.classList.toggle('active', Math.random() > 0.4);
            });

            this.waveformAnimationFrame = requestAnimationFrame(animate);
        };

        animate();
    }

    stopWaveformAnimation() {
        if (this.waveformAnimationFrame) {
            cancelAnimationFrame(this.waveformAnimationFrame);
            this.waveformAnimationFrame = null;
        }

        const waveformContainer = document.getElementById(`${this.prefix}-streaming-waveform`);
        if (waveformContainer) {
            const bars = waveformContainer.querySelectorAll('.waveform-bar');
            bars.forEach(bar => bar.classList.remove('active'));
        }
    }

    startProgressUpdates() {
        if (this.progressInterval) {
            console.log('[Streaming UI] Progress interval already running');
            return;
        }

        console.log('[Streaming UI] Starting progress updates');
        this.progressInterval = setInterval(() => {
            // Don't update while paused
            if (this.isPaused) return;

            if (this.isPlaying && this.playbackStartTime > 0) {
                const elapsed = this.audioContext.currentTime - this.playbackStartTime;
                const currentPosition = this.playedDuration + elapsed;
                // Log every ~1 second to avoid spam
                if (Math.floor(currentPosition * 10) % 10 === 0) {
                    console.log('[Streaming UI] Progress:', currentPosition.toFixed(1), '/', this.totalDuration.toFixed(1));
                }
                this.updateStreamingUI(currentPosition, this.totalDuration);
            }
        }, 100);
    }

    async addChunk(base64Audio, sampleRate) {
        this.sampleRate = sampleRate;
        this.receivedChunks++;

        // Decode base64 to ArrayBuffer
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        try {
            // Decode audio data
            const audioBuffer = await this.audioContext.decodeAudioData(bytes.buffer.slice(0));

            // Store for combining later
            this.allBuffers.push(audioBuffer);
            this.totalDuration += audioBuffer.duration;

            // Add to playback queue
            this.audioQueue.push(audioBuffer);

            // Start playing if not already
            if (!this.isPlaying) {
                this.playNext();
            }
        } catch (e) {
            console.error('Error decoding audio chunk:', e);
        }

        // Update progress
        this.updateProgress();
    }

    playNext() {
        if (this.audioQueue.length === 0) {
            this.isPlaying = false;
            console.log('[Streaming Playback] Queue empty, waiting for more chunks...');
            // Don't stop waveform animation yet - more chunks might come
            // But update status text
            const text = document.getElementById(`${this.prefix}-streaming-text`);
            if (text && this.receivedChunks < this.totalChunks) {
                text.textContent = `Buffering... (${this.receivedChunks}/${this.totalChunks})`;
            }
            return;
        }

        this.isPlaying = true;
        const buffer = this.audioQueue.shift();
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(this.audioContext.destination);

        // Schedule playback
        const now = this.audioContext.currentTime;
        const startAt = Math.max(now, this.nextStartTime);
        source.start(startAt);
        console.log('[Streaming Playback] Playing buffer, duration:', buffer.duration.toFixed(2), 's, starting at:', startAt.toFixed(2));

        // Track playback position
        if (this.playbackStartTime === 0) {
            this.playbackStartTime = startAt;
            console.log('[Streaming Playback] First chunk, starting progress tracking');
            this.startProgressUpdates();
            this.startWaveformAnimation();
        }

        // When this buffer ends, update played duration
        const bufferDuration = buffer.duration;

        // Schedule next chunk to play immediately after this one
        this.nextStartTime = startAt + buffer.duration;

        // When this chunk ends, play the next one
        source.onended = () => {
            this.playedDuration += bufferDuration;
            this.playbackStartTime = this.audioContext.currentTime;
            this.playNext();
        };

        this.currentSource = source;
    }

    updateProgress() {
        const container = document.getElementById(`${this.prefix}-audio-container`);
        const waveformContainer = document.getElementById(`${this.prefix}-waveform`);

        // Show container
        if (container) {
            container.classList.add('visible');
        }

        // Update metrics
        const genTime = (performance.now() - this.startTime) / 1000;
        const timeEl = document.getElementById(`${this.prefix}-metric-time`);
        if (timeEl) {
            timeEl.textContent = genTime.toFixed(1) + 's';
        }

        // Show chunk progress and accumulated duration
        const durationEl = document.getElementById(`${this.prefix}-metric-duration`);
        if (durationEl) {
            durationEl.textContent = `${this.totalDuration.toFixed(1)}s (${this.receivedChunks}/${this.totalChunks})`;
        }

        // Update streaming UI total duration (so the progress bar has a reference)
        const totalEl = document.getElementById(`${this.prefix}-streaming-total`);
        if (totalEl) {
            totalEl.textContent = this.formatTime(this.totalDuration);
        }

        // Animate waveform
        if (waveformContainer && this.receivedChunks === 1) {
            generateWaveformBars(waveformContainer);
        }
    }

    // Combine all AudioBuffers into one
    combineBuffers() {
        if (this.allBuffers.length === 0) return null;
        if (this.allBuffers.length === 1) return this.allBuffers[0];

        // Calculate total length
        let totalLength = 0;
        const numChannels = this.allBuffers[0].numberOfChannels;
        const sampleRate = this.allBuffers[0].sampleRate;

        for (const buffer of this.allBuffers) {
            totalLength += buffer.length;
        }

        // Create combined buffer
        const combined = this.audioContext.createBuffer(numChannels, totalLength, sampleRate);

        // Copy data from each buffer
        for (let channel = 0; channel < numChannels; channel++) {
            const channelData = combined.getChannelData(channel);
            let offset = 0;
            for (const buffer of this.allBuffers) {
                channelData.set(buffer.getChannelData(channel), offset);
                offset += buffer.length;
            }
        }

        return combined;
    }

    // Encode AudioBuffer to WAV blob
    audioBufferToWav(buffer) {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const format = 1; // PCM
        const bitDepth = 16;

        const bytesPerSample = bitDepth / 8;
        const blockAlign = numChannels * bytesPerSample;

        // Interleave channels
        let interleaved;
        if (numChannels === 2) {
            const left = buffer.getChannelData(0);
            const right = buffer.getChannelData(1);
            interleaved = new Float32Array(left.length * 2);
            for (let i = 0; i < left.length; i++) {
                interleaved[i * 2] = left[i];
                interleaved[i * 2 + 1] = right[i];
            }
        } else {
            interleaved = buffer.getChannelData(0);
        }

        // Create WAV file
        const dataLength = interleaved.length * bytesPerSample;
        const headerLength = 44;
        const wavBuffer = new ArrayBuffer(headerLength + dataLength);
        const view = new DataView(wavBuffer);

        // Write WAV header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true); // fmt chunk size
        view.setUint16(20, format, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * blockAlign, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitDepth, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);

        // Write audio data
        const offset = 44;
        for (let i = 0; i < interleaved.length; i++) {
            const sample = Math.max(-1, Math.min(1, interleaved[i]));
            const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
            view.setInt16(offset + i * 2, intSample, true);
        }

        return new Blob([wavBuffer], { type: 'audio/wav' });
    }

    async finalize() {
        console.log('[Streaming] Finalizing with', this.allBuffers.length, 'buffers');

        // Hide streaming UI, show standard player
        this.hideStreamingUI();

        // Combine all buffers into one
        const combinedBuffer = this.combineBuffers();
        if (!combinedBuffer) {
            console.error('[Streaming] No buffers to combine');
            return;
        }

        console.log('[Streaming] Combined buffer duration:', combinedBuffer.duration);

        // Encode as WAV
        const wavBlob = this.audioBufferToWav(combinedBuffer);
        const audioUrl = URL.createObjectURL(wavBlob);

        // Set up the standard audio player for replay/download
        const player = document.getElementById(`${this.prefix}-audio-player`);
        if (player) {
            player.src = audioUrl;
            // Set up waveform animation with the player
            const waveformContainer = document.getElementById(`${this.prefix}-waveform`);
            if (waveformContainer) {
                animateWaveform(waveformContainer, player);
            }
        }

        // Final metrics
        const genTime = (performance.now() - this.startTime) / 1000;
        const timeEl = document.getElementById(`${this.prefix}-metric-time`);
        if (timeEl) {
            timeEl.textContent = genTime.toFixed(2) + 's';
        }

        const durationEl = document.getElementById(`${this.prefix}-metric-duration`);
        if (durationEl) {
            durationEl.textContent = this.totalDuration.toFixed(1) + 's';
        }

        const rtfEl = document.getElementById(`${this.prefix}-metric-rtf`);
        if (rtfEl && this.totalDuration > 0 && genTime > 0) {
            rtfEl.textContent = (genTime / this.totalDuration).toFixed(2) + 'x';
        }
    }

    stop() {
        if (this.currentSource) {
            try {
                this.currentSource.stop();
            } catch (e) { }
        }
        this.audioQueue = [];
        this.isPlaying = false;
        this.isPaused = false;

        // Clean up progress interval
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }

        // Stop waveform animation
        this.stopWaveformAnimation();

        // Hide streaming UI
        this.hideStreamingUI();
    }
}

// Global streaming player instance
let streamingPlayer = null;

/**
 * Generate with streaming for long text
 */
async function generateWithStreaming(prefix, endpoint, requestBody) {
    console.log('[Streaming] Starting streaming request to:', endpoint);
    console.log('[Streaming] Request body:', requestBody);

    streamingPlayer = new StreamingAudioPlayer(prefix);
    await streamingPlayer.init();

    const btn = document.getElementById(`${prefix}-generate-btn`);
    btn.classList.add('loading');
    btn.disabled = true;

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(requestBody)
        });

        console.log('[Streaming] Response status:', response.status);

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Streaming request failed'));
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            console.log('[Streaming] Read chunk, done:', done, 'value length:', value?.length);
            if (done) {
                console.log('[Streaming] Stream ended');
                break;
            }

            const decoded = decoder.decode(value, { stream: true });
            console.log('[Streaming] Decoded:', decoded.substring(0, 100) + '...');
            buffer += decoded;

            // Process complete SSE messages
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';  // Keep incomplete line in buffer

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));
                        console.log('[Streaming] Parsed SSE event:', data.type);

                        if (data.type === 'start') {
                            streamingPlayer.totalChunks = data.total_chunks;
                            showToast(t('streamingChunk').replace('{cur}', data.total_chunks).replace('{total}', data.total_chunks), 'info');
                        } else if (data.type === 'chunk') {
                            console.log('[Streaming] Received chunk', data.chunk_index + 1, '/', data.total_chunks);
                            await streamingPlayer.addChunk(data.audio, data.sample_rate);
                        } else if (data.type === 'done') {
                            await streamingPlayer.finalize();
                            showToast(t('genComplete'), 'success');
                        } else if (data.type === 'error') {
                            console.error('[Streaming] Server error:', data.error);
                            throw new Error(data.error);
                        }
                    } catch (e) {
                        if (e.message !== 'Unexpected end of JSON input') {
                            console.error('[Streaming] Error parsing SSE:', e, 'Line:', line);
                        }
                    }
                }
            }
        }
        console.log('[Streaming] Finished processing stream');
    } catch (error) {
        console.error('[Streaming] Fetch error:', error);
        showToast(error.message, 'error');
        if (streamingPlayer) streamingPlayer.stop();
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

// ============================================
// STATE
// ============================================

// Default API key for demo (can be overridden in Settings)
const DEFAULT_API_KEY = 'your-api-key-1';

const state = {
    apiKey: localStorage.getItem('qwen-tts-api-key') || DEFAULT_API_KEY,
    language: localStorage.getItem('qwen-tts-lang') || 'zh-cn',
    selectedSpeaker: 'Ryan',
    cvCloneMode: false,           // true = 自定义页选中了已保存克隆语音
    cvSelectedPromptId: null,     // 自定义页选中的克隆语音 prompt_id
    savedPrompts: [],
    uploadedAudio: null,
    uploadedAudioBase64: null,
    uploadedFileBase64: null,
    recordedAudioBase64: null,
    selectedPromptId: null,
    streamingMode: false,
    lastGeneratedAudio: { cv: null, vd: null }
};

/**
 * Translation helper function
 */
function t(key) {
    return i18n[state.language]?.[key] || i18n.en[key] || key;
}

// API documentation strings: English original -> Chinese (render-layer substitution)
const API_DOCS_ZH = {
    'Custom Voice API': '自定义语音接口',
    'Generate speech using one of 9 preset speakers. Supports emotional control via style instructions and multiple languages.': '使用 9 个预设角色之一生成语音，支持通过风格指令控制情感，并支持多种语言。',
    'Request body format': '请求体格式',
    'API authentication key': 'API 鉴权密钥',
    'Text to synthesize': '待合成文本',
    'Name of the speaker': '角色名称',
    'Language code or "Auto"': '语言代码，或填 "Auto"',
    'Style/emotion instruction': '风格/情感指令',
    'Speech speed (0.5 to 2.0)': '语速（0.5 至 2.0）',
    'Audio format ("base64" or "float")': '音频格式（"base64" 或 "float"）',
    'Duration of generated audio in seconds': '生成音频的时长（秒）',
    'Real-time factor (generation_time / audio_duration)': '实时因子（生成时间 / 音频时长）',
    'Time taken to generate audio in seconds': '生成音频耗时（秒）',
    'Voice Design API': '语音设计接口',
    'Create custom voices using natural language descriptions. Describe the voice characteristics you want (age, gender, accent, emotion, etc.).': '用自然语言描述创建自定义语音，描述你想要的声音特征（年龄、性别、口音、情感等）。',
    'Voice description prompt': '语音描述提示词',
    'Voice Clone API': '语音克隆接口',
    'Clone any voice from a reference audio sample. Choose a method below:': '从参考音频样本克隆任意语音，可选择下方方式：',
    'Clone (Base)': '克隆（基础模型）',
    'Clone any voice from a reference audio sample. Provide the audio and transcript to generate new speech in that voice.': '从参考音频样本克隆任意语音，提供音频与逐字稿，即可用该声音生成新语音。',
    'Transcript of reference audio (required if x_vector_only_mode is false)': '参考音频逐字稿（x_vector_only_mode 为 false 时必填）',
    'Use X-vector only (no transcript)': '仅使用 X 向量（无需逐字稿）',
    'Audio format': '音频格式',
    'Reference audio (base64 encoded)': '参考音频（base64 编码）',
    'Whether the prompt was cached (HIT/MISS)': '该提示是否命中缓存（HIT/MISS）',
    'Upload Audio': '上传音频',
    'Upload Reference Audio': '上传参考音频',
    'Upload an audio file to get its base64 string. Use this if you want to use a file instead of raw base64.': '上传音频文件以获取其 base64 字符串；当希望使用文件而非原始 base64 时采用此方式。',
    'File upload': '文件上传',
    'Audio file to upload (WAV, MP3, etc.)': '待上传的音频文件（WAV、MP3 等）',
    'File uploaded and encoded successfully': '文件已上传并编码成功',
    'Create Prompt': '创建提示',
    'Create Reusable Prompt': '创建可复用提示',
    'Create a cached prompt from reference audio for faster subsequent generations.': '基于参考音频创建缓存提示，加快后续生成速度。',
    'Use Prompt': '使用提示',
    'Generate with Saved Prompt': '用已保存提示生成',
    'Generate speech using a previously saved voice prompt.': '使用之前保存的语音提示生成语音。',
    'Health & Cache APIs': '健康与缓存接口',
    'Monitor server health, model status, and manage the voice prompt cache.': '监控服务器健康状态、模型状态，并管理语音提示缓存。',
    'Models Health': '模型健康状态',
    'Cache Statistics': '缓存统计',
    'Clear Cache': '清除缓存',
    'Cache cleared successfully': '缓存已清除',
    'Text to synthesize with the saved voice.': '用已保存语音合成的文本。'
};

function apiText(text) {
    if (state.language === 'zh-cn' && typeof text === 'string') {
        return API_DOCS_ZH[text] || text;
    }
    return text;
}

/**
 * Switch language and update all UI text
 */
function switchLanguage(lang) {
    state.language = lang;
    localStorage.setItem('qwen-tts-lang', lang);

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = t(key);
        } else if (el.tagName === 'SELECT') {
            el.querySelectorAll('option').forEach(opt => {
                const optKey = opt.dataset.i18n;
                if (optKey) opt.textContent = t(optKey);
            });
        } else {
            el.textContent = t(key);
        }
    });

    // Placeholder-only i18n elements
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    // Tooltip title i18n elements
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.title = t(el.dataset.i18nTitle);
    });

    // Sync language select option labels
    document.querySelectorAll('select.lang-options').forEach(sel => {
        sel.querySelectorAll('option').forEach(opt => {
            const optKey = opt.dataset.i18n;
            if (optKey) opt.textContent = t(optKey);
        });
    });

    // Sync streaming hint / char limit
    const hint = document.getElementById('vc-streaming-hint');
    const charLimit = document.getElementById('vc-char-limit');
    if (hint) hint.textContent = state.streamingMode ? t('streamingHint') : t('singleHint');
    if (charLimit) charLimit.textContent = state.streamingMode ? t('unlimited') : '2000';

    // Re-render speaker grid and API docs panel so their text follows the language
    renderSpeakerGrid();
    renderCvCloneGrid();
    renderSavedPrompts();
    if (document.getElementById('api-docs-panel')?.classList.contains('open')) {
        updateApiDocsPanel();
    }

    // Update recording prompt text
    const promptText = document.getElementById('vc-prompt-text');
    if (promptText) {
        promptText.textContent = RECORDING_PROMPTS[lang] || RECORDING_PROMPTS.en;
    }

    // Update language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get headers with API key
 */
function getHeaders(contentType = 'application/json') {
    const headers = {};
    if (contentType) {
        headers['Content-Type'] = contentType;
    }
    if (state.apiKey) {
        headers['X-API-Key'] = state.apiKey;
    }
    return headers;
}

/**
 * Normalize a FastAPI error body into readable text.
 * Pydantic returns detail as an array of issue objects; older backends return a string.
 */
function formatApiError(errorBody, fallback) {
    const detail = errorBody && errorBody.detail;
    if (Array.isArray(detail)) {
        return detail.map(issue => {
            const field = Array.isArray(issue.loc) ? issue.loc.join('.') : (issue.loc || '');
            return field ? `${field}: ${issue.msg}` : issue.msg;
        }).join('；');
    }
    if (typeof detail === 'string' && detail) return detail;
    if (detail && typeof detail === 'object') {
        return detail.msg || JSON.stringify(detail);
    }
    return fallback || 'Generation failed';
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

/**
 * Show/hide loading overlay
 */
function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    overlay.style.display = show ? 'flex' : 'none';
}

/**
 * Convert file to base64
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // Remove data URL prefix (e.g., "data:audio/wav;base64,")
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
    });
}

/**
 * Format file size
 */
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Format duration
 */
function formatDuration(seconds) {
    if (seconds < 60) return seconds.toFixed(1) + 's';
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    return `${mins}m ${secs}s`;
}

/**
 * Convert audio blob to WAV format using Web Audio API
 */
async function convertToWav(audioBlob) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Decode the audio blob
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    // Create WAV from audio buffer
    const numberOfChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const length = audioBuffer.length * numberOfChannels * 2;

    const wavBuffer = new ArrayBuffer(44 + length);
    const view = new DataView(wavBuffer);

    // WAV header
    const writeString = (offset, string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numberOfChannels * 2, true);
    view.setUint16(32, numberOfChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length, true);

    // Write audio samples
    let offset = 44;
    for (let i = 0; i < audioBuffer.length; i++) {
        for (let channel = 0; channel < numberOfChannels; channel++) {
            const sample = audioBuffer.getChannelData(channel)[i];
            const intSample = Math.max(-1, Math.min(1, sample)) * 0x7FFF;
            view.setInt16(offset, intSample, true);
            offset += 2;
        }
    }

    audioContext.close();
    return new Blob([wavBuffer], { type: 'audio/wav' });
}

/**
 * Generate waveform bars
 */
function generateWaveformBars(container, count = 50) {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const bar = document.createElement('div');
        bar.className = 'waveform-bar';
        bar.style.height = `${Math.random() * 40 + 10}px`;
        container.appendChild(bar);
    }
}

/**
 * Animate waveform with audio
 */
function animateWaveform(container, audioElement) {
    const bars = container.querySelectorAll('.waveform-bar');
    let animationFrame;

    const animate = () => {
        if (audioElement.paused) {
            bars.forEach(bar => bar.classList.remove('active'));
            return;
        }

        bars.forEach((bar, i) => {
            const height = Math.random() * 50 + 10;
            bar.style.height = height + 'px';
            bar.classList.toggle('active', Math.random() > 0.5);
        });

        animationFrame = requestAnimationFrame(animate);
    };

    audioElement.onplay = () => {
        animate();
    };

    audioElement.onpause = () => {
        cancelAnimationFrame(animationFrame);
        bars.forEach(bar => bar.classList.remove('active'));
    };

    audioElement.onended = () => {
        cancelAnimationFrame(animationFrame);
        bars.forEach(bar => bar.classList.remove('active'));
    };
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Check server health
 */
async function checkHealth() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    try {
        statusDot.className = 'status-dot loading';
        statusText.textContent = t('connecting');

        const response = await fetch(CONFIG.endpoints.health);
        const data = await response.json();

        statusDot.className = 'status-dot';
        statusText.textContent = t('online');
        return true;
    } catch (error) {
        statusDot.className = 'status-dot error';
        statusText.textContent = t('offline');
        return false;
    }
}

/**
 * Check models health
 */
async function checkModelsHealth() {
    try {
        const response = await fetch(CONFIG.endpoints.modelsHealth);
        const data = await response.json();

        // Update status cards
        const m = data.models || {};
        const r = data.resident || {};
        const hasCv = m.custom_voice_pro === 'available' || m.custom_voice_lite === 'available';
        const hasVd = m.voice_design_pro === 'available' || m.voice_design_lite === 'available';
        const hasBase = m.base_pro === 'available' || m.base_lite === 'available';
        // Prefer the resident flag when present; fall back to file availability
        updateModelStatus('status-custom-voice', r.custom_voice === undefined ? hasCv : r.custom_voice === 'loaded');
        updateModelStatus('status-voice-design', r.voice_design === undefined ? hasVd : r.voice_design === 'loaded');
        updateModelStatus('status-base', r.base === undefined ? hasBase : r.base === 'loaded');

        return data;
    } catch (error) {
        console.error('Failed to check models health:', error);
        return null;
    }
}

function updateModelStatus(elementId, loaded) {
    const element = document.getElementById(elementId);
    element.textContent = loaded ? t('loaded') : t('notLoaded');
    element.className = loaded ? 'status-card-value loaded' : 'status-card-value not-loaded';
}

/**
 * Fetch cache stats
 */
async function fetchCacheStats() {
    try {
        const response = await fetch(CONFIG.endpoints.base.cacheStats, {
            headers: getHeaders(null)
        });

        if (!response.ok) {
            throw new Error('Failed to fetch cache stats');
        }

        const data = await response.json();

        document.getElementById('cache-enabled').textContent = data.enabled ? t('enabled') : t('disabled');
        document.getElementById('cache-size').textContent = `${data.size} / ${data.max_size}`;
        document.getElementById('cache-hit-rate').textContent = `${data.hit_rate_percent?.toFixed(1) || 0}%`;
        document.getElementById('cache-requests').textContent = data.total_requests || 0;

        return data;
    } catch (error) {
        console.error('Failed to fetch cache stats:', error);
        return null;
    }
}

/**
 * Clear cache
 */
async function clearCache() {
    try {
        const response = await fetch(CONFIG.endpoints.base.cacheClear, {
            method: 'POST',
            headers: getHeaders(null)
        });

        if (!response.ok) {
            throw new Error('Failed to clear cache');
        }

        showToast(t('cacheClearedOk'), 'success');
        fetchCacheStats();
    } catch (error) {
        showToast(t('cacheClearFailed'), 'error');
    }
}

/**
 * Unload all loaded models and release memory (backend process stays alive)
 */
async function unloadModels() {
    const btn = document.getElementById('unload-models');
    if (btn) { btn.disabled = true; }
    try {
        const response = await fetch(CONFIG.endpoints.base.unloadModels, {
            method: 'POST',
            headers: getHeaders(null)
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Failed to unload models'));
        }

        showToast(t('modelsUnloaded'), 'success');
        // Refresh status: models are now shown as not loaded
        checkModelsHealth();
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        if (btn) { btn.disabled = false; }
    }
}

// 后端已停止后：优先关闭本标签页；浏览器拦截关闭（非脚本打开）则跳成静态停止提示页。
async function closeTabOrShowStoppedPage() {
    // 先尝试直接关闭。多数浏览器只允许关闭由脚本/书签打开的页。
    window.close();
    // 留一帧让 close 生效；若仍停留在本页，就替换成停止提示，避免空壳可点。
    await new Promise(r => setTimeout(r, 300));
    if (!window.closed) {
        const lang = (typeof state !== 'undefined' && state.language) || 'zh-cn';
        const stoppedTitle = lang === 'zh-cn' ? '后端已停止' : 'Backend stopped';
        const stoppedText = lang === 'zh-cn'
            ? '本服务已彻底关闭。需要使用时，双击「老猫的TTS工具箱」App 重新拉起即可，本标签页可直接关闭。'
            : 'The backend has been stopped. Double-click the launcher App to restart; this tab can be closed.';
        document.documentElement.innerHTML = `
            <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;">
                <div style="max-width:420px;text-align:center;padding:32px;">
                    <div style="font-size:40px;margin-bottom:16px;">⏻</div>
                    <h2 style="margin:0 0 12px;font-size:22px;">${stoppedTitle}</h2>
                    <p style="margin:0;line-height:1.7;color:#94a3b8;font-size:15px;">${stoppedText}</p>
                </div>
            </body>`;
    }
}

async function shutdownBackend() {
    const btn = document.getElementById('shutdown-backend');
    if (btn) { btn.disabled = true; }
    try {
        const response = await fetch(CONFIG.endpoints.base.shutdown, {
            method: 'POST',
            headers: getHeaders(null)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Failed to stop backend'));
        }
        showToast(t('backendShuttingDown'), 'success');
        // The process exits ~1s after this; poll the health endpoint to confirm it is down.
        setTimeout(async () => {
            for (let i = 0; i < 6; i++) {
                try {
                    await fetch(CONFIG.endpoints.health, { cache: 'no-store' });
                } catch (e) {
                    // Backend confirmed stopped: try to close this tab.
                    showToast(t('backendClosed'), 'info');
                    await closeTabOrShowStoppedPage();
                    return;
                }
                await new Promise(r => setTimeout(r, 800));
            }
        }, 1200);
    } catch (error) {
        showToast(error.message, 'error');
        if (btn) { btn.disabled = false; }
    }
}

async function checkModelUpdates() {
    const btn = document.getElementById('check-updates');
    if (btn) { btn.disabled = true; }
    showToast(t('checkingUpdates'), 'info');
    try {
        const response = await fetch(CONFIG.endpoints.base.checkUpdates, {
            method: 'POST',
            headers: getHeaders(null)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Update check failed'));
        }
        const data = await response.json();
        if (data.updated_any) {
            showToast(t('updatesApplied'), 'success');
        } else {
            showToast(t('updatesUpToDate'), 'success');
        }
        // Refresh resident status after any model reload/release
        checkModelsHealth();
    } catch (error) {
        showToast(error.message || t('updatesError'), 'error');
    } finally {
        if (btn) { btn.disabled = false; }
    }
}

/**
 * Generate Custom Voice
 */
async function generateCustomVoice() {
    const text = document.getElementById('cv-text').value.trim();
    const language = document.getElementById('cv-language').value;
    const speed = parseFloat(document.getElementById('cv-speed').value);
    const instruct = document.getElementById('cv-instruct').value.trim() || '';

    if (!text) {
        showToast(t('noText'), 'warning');
        return;
    }

    if (!state.apiKey) {
        showToast(t('noApiKey'), 'warning');
        return;
    }

    // Clone voice branch: a saved clone voice was selected in this page
    if (state.cvCloneMode && state.cvSelectedPromptId) {
        return generateCustomCloneVoice(text, language, speed);
    }

    const btn = document.getElementById('cv-generate-btn');
    btn.classList.add('loading');
    btn.disabled = true;


    try {
        const startTime = performance.now();

        const response = await fetch(CONFIG.endpoints.customVoice.generate, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                text,
                language,
                speaker: state.selectedSpeaker,
                instruct,
                speed,
                response_format: 'base64'
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Generation failed'));
        }

        const data = await response.json();
        const genTime = (performance.now() - startTime) / 1000;

        // Play audio
        playAudio('cv', data.audio, data.sample_rate, {
            generationTime: genTime,
            headers: Object.fromEntries(response.headers.entries())
        });

        // Store for save-to-library feature
        state.lastGeneratedAudio.cv = { base64: data.audio, text };
        const saveContainer = document.getElementById('cv-save-voice');
        if (saveContainer) saveContainer.style.display = 'block';

        showToast(t('cvGenerated'), 'success');
        checkModelsHealth();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;

    }
}

/**
 * Generate on the custom-voice page using a saved clone prompt.
 * Reuses the Base clone model; output plays in the custom-voice player.
 */
async function generateCustomCloneVoice(text, language, speed) {
    const btn = document.getElementById('cv-generate-btn');
    btn.classList.add('loading');
    btn.disabled = true;

    try {
        const startTime = performance.now();

        const response = await fetch(CONFIG.endpoints.base.generateWithPrompt, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                text,
                language,
                prompt_id: state.cvSelectedPromptId,
                response_format: 'base64'
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Generation failed'));
        }

        const data = await response.json();
        const genTime = (performance.now() - startTime) / 1000;

        playAudio('cv', data.audio, data.sample_rate, {
            generationTime: genTime,
            headers: Object.fromEntries(response.headers.entries())
        });

        state.lastGeneratedAudio.cv = { base64: data.audio, text };
        const saveContainer = document.getElementById('cv-save-voice');
        if (saveContainer) saveContainer.style.display = 'block';

        showToast(t('savedPromptUsed'), 'success');
        checkModelsHealth();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

/**
 * Generate Voice Design
 */
async function generateVoiceDesign() {
    const text = document.getElementById('vd-text').value.trim();
    const language = document.getElementById('vd-language').value;
    const speed = parseFloat(document.getElementById('vd-speed').value);
    const instruct = document.getElementById('vd-instruct').value.trim();

    if (!text) {
        showToast(t('noText'), 'warning');
        return;
    }

    if (!instruct) {
        showToast(t('noVoiceDesc'), 'warning');
        return;
    }

    if (!state.apiKey) {
        showToast(t('noApiKey'), 'warning');
        return;
    }

    const btn = document.getElementById('vd-generate-btn');
    btn.classList.add('loading');
    btn.disabled = true;


    try {
        const startTime = performance.now();

        const response = await fetch(CONFIG.endpoints.voiceDesign.generate, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                text,
                language,
                instruct,
                speed,
                response_format: 'base64'
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Generation failed'));
        }

        const data = await response.json();
        const genTime = (performance.now() - startTime) / 1000;

        // Play audio
        playAudio('vd', data.audio, data.sample_rate, {
            generationTime: genTime,
            headers: Object.fromEntries(response.headers.entries())
        });

        // Store for save-to-library feature
        state.lastGeneratedAudio.vd = { base64: data.audio, text };
        const saveContainer = document.getElementById('vd-save-voice');
        if (saveContainer) saveContainer.style.display = 'block';

        showToast(t('vdGenerated'), 'success');
        checkModelsHealth();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;

    }
}

/**
 * Clone Voice
 */
async function cloneVoice() {
    const text = document.getElementById('vc-text').value.trim();
    const language = document.getElementById('vc-language').value;
    const speed = parseFloat(document.getElementById('vc-speed').value);
    const refText = document.getElementById('vc-ref-text').value.trim();
    const xVectorOnly = document.getElementById('vc-xvector-toggle').classList.contains('active');

    if (!text) {
        showToast(t('noText'), 'warning');
        return;
    }

    if (!state.apiKey) {
        showToast(t('noApiKey'), 'warning');
        return;
    }

    // Check if use saved prompt
    if (state.selectedPromptId) {
        return generateWithPrompt(text, language, speed);
    }

    // Determine active audio source
    let audioBase64 = null;
    // Check if Upload tab is active (default)
    const uploadTabBtn = document.querySelector('.card-sub-tab[data-target="vc-tab-upload"]');
    const isUploadTab = uploadTabBtn && uploadTabBtn.classList.contains('active');

    if (isUploadTab) {
        audioBase64 = state.uploadedFileBase64;
        if (!audioBase64) {
            showToast(t('needUploadAudio'), 'warning');
            return;
        }
    } else {
        // Recording tab
        audioBase64 = state.recordedAudioBase64;
        if (!audioBase64) {
            showToast(t('needRecordAudio'), 'warning');
            return;
        }
    }

    if (!xVectorOnly && !refText) {
        showToast(t('noRefText'), 'warning');
        return;
    }

    // Use streaming if toggle is ON
    if (state.streamingMode) {
        const requestBody = {
            text,
            language,
            ref_audio_base64: audioBase64,
            ref_text: xVectorOnly ? null : refText,
            speed,
            chunk_size: CONFIG.streaming.chunkSize
        };
        if (CONFIG.streaming.useSeed) {
            requestBody.seed = Math.floor(Math.random() * 2147483647);
        }
        return generateWithStreaming('vc', CONFIG.endpoints.base.cloneStream, requestBody);
    }

    const btn = document.getElementById('vc-generate-btn');
    btn.classList.add('loading');
    btn.disabled = true;


    try {
        const startTime = performance.now();

        const response = await fetch(CONFIG.endpoints.base.clone, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                text,
                language,
                ref_audio_base64: audioBase64,
                ref_text: xVectorOnly ? null : refText,
                x_vector_only_mode: xVectorOnly,
                speed,
                response_format: 'base64'
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Clone failed'));
        }

        const data = await response.json();
        const genTime = (performance.now() - startTime) / 1000;

        // Play audio
        playAudio('vc', data.audio, data.sample_rate, {
            generationTime: genTime,
            headers: Object.fromEntries(response.headers.entries())
        });

        showToast(t('vcGenerated'), 'success');
        checkModelsHealth();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;

    }
}

/**
 * Create voice prompt
 */
async function createVoicePrompt() {
    const refText = document.getElementById('vc-ref-text').value.trim();
    const voiceName = document.getElementById('vc-voice-name').value.trim();
    const xVectorOnly = document.getElementById('vc-xvector-toggle').classList.contains('active');

    // Determine active audio source
    let audioBase64 = null;
    // Check if Upload tab is active (default)
    const uploadTabBtn = document.querySelector('.card-sub-tab[data-target="vc-tab-upload"]');
    const isUploadTab = uploadTabBtn && uploadTabBtn.classList.contains('active');

    if (isUploadTab) {
        audioBase64 = state.uploadedFileBase64;
        if (!audioBase64) {
            showToast(t('needUploadFirst'), 'warning');
            return;
        }
    } else {
        // Recording tab
        audioBase64 = state.recordedAudioBase64;
        if (!audioBase64) {
            showToast(t('needRecordFirst'), 'warning');
            return;
        }
    }

    if (!xVectorOnly && !refText) {
        showToast(t('noRefText'), 'warning');
        return;
    }

    if (!state.apiKey) {
        showToast(t('noApiKey'), 'warning');
        return;
    }

    const btn = document.getElementById('vc-create-prompt-btn');
    btn.classList.add('loading');
    btn.disabled = true;

    try {
        const response = await fetch(CONFIG.endpoints.base.createPrompt, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                ref_audio_base64: audioBase64,
                ref_text: xVectorOnly ? null : refText,
                x_vector_only_mode: xVectorOnly,
                name: voiceName || null
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Failed to create prompt'));
        }

        const data = await response.json();

        // Refresh prompts from server
        await fetchSavedPrompts();

        // Clear the name input after saving
        document.getElementById('vc-voice-name').value = '';

        const displayName = voiceName || data.prompt_id.slice(0, 8) + '...';
        showToast(`Voice saved: ${displayName}`, 'success');

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

/**
 * Generate with saved prompt
 */
async function generateWithPrompt(text, language, speed) {
    if (!state.selectedPromptId) return;

    // Use streaming if toggle is ON
    if (state.streamingMode) {
        const requestBody = {
            text,
            language,
            prompt_id: state.selectedPromptId,
            speed,
            chunk_size: CONFIG.streaming.chunkSize
        };
        if (CONFIG.streaming.useSeed) {
            requestBody.seed = Math.floor(Math.random() * 2147483647);
        }
        return generateWithStreaming('vc', CONFIG.endpoints.base.generateWithPromptStream, requestBody);
    }

    const btn = document.getElementById('vc-generate-btn');
    btn.classList.add('loading');
    btn.disabled = true;


    try {
        const startTime = performance.now();

        const response = await fetch(CONFIG.endpoints.base.generateWithPrompt, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                text,
                language,
                prompt_id: state.selectedPromptId,
                response_format: 'base64'
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(formatApiError(error, 'Generation failed'));
        }

        const data = await response.json();
        const genTime = (performance.now() - startTime) / 1000;

        playAudio('vc', data.audio, data.sample_rate, {
            generationTime: genTime,
            headers: Object.fromEntries(response.headers.entries())
        });

        showToast(t('savedPromptUsed'), 'success');

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;

    }
}

/**
 * Play audio from base64
 */
function playAudio(prefix, base64Audio, sampleRate, metrics = {}) {
    const container = document.getElementById(`${prefix}-audio-container`);
    const player = document.getElementById(`${prefix}-audio-player`);
    const waveformContainer = document.getElementById(`${prefix}-waveform`);

    // Create blob URL
    const audioBlob = base64ToBlob(base64Audio, 'audio/wav');
    const audioUrl = URL.createObjectURL(audioBlob);

    // Set audio source
    player.src = audioUrl;

    // Generate waveform
    generateWaveformBars(waveformContainer);
    animateWaveform(waveformContainer, player);

    // Show container
    container.classList.add('visible');

    // Update metrics
    if (metrics.generationTime) {
        document.getElementById(`${prefix}-metric-time`).textContent = metrics.generationTime.toFixed(2) + 's';
    }

    // Parse headers for additional metrics
    if (metrics.headers) {
        if (metrics.headers['x-audio-duration']) {
            document.getElementById(`${prefix}-metric-duration`).textContent =
                parseFloat(metrics.headers['x-audio-duration']).toFixed(2) + 's';
        }
        if (metrics.headers['x-rtf']) {
            document.getElementById(`${prefix}-metric-rtf`).textContent =
                parseFloat(metrics.headers['x-rtf']).toFixed(2) + 'x';
        }
        if (metrics.headers['x-cache-status'] && prefix === 'vc') {
            document.getElementById('vc-metric-cache').textContent = metrics.headers['x-cache-status'];
        }
    }

    // Auto-play
    player.play().catch(() => { });
}

/**
 * Convert base64 to blob
 */
function base64ToBlob(base64, mimeType) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
}

// 下载/保存当前播放器里的音频为 WAV 文件（流式与非流式都从 <audio> 的 blob URL 取）
async function downloadAudio(prefix) {
    const player = document.getElementById(`${prefix}-audio-player`);
    if (!player || !player.src) {
        showToast(t('noAudioToSave'), 'error');
        return;
    }
    try {
        const resp = await fetch(player.src);
        const blob = await resp.blob();
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `老猫TTS_${prefix}_${stamp}.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        showToast(t('audioSaved'), 'success');
    } catch (e) {
        showToast(formatApiError(e, '保存音频失败'), 'error');
    }
}

// ============================================
// UI COMPONENTS
// ============================================

/**
 * Render speaker grid
 */
function renderSpeakerGrid() {
    const grid = document.getElementById('cv-speaker-grid');
    grid.innerHTML = '';

    SPEAKERS.forEach(speaker => {
        const langZh = { Chinese: '中文', English: '英文', Japanese: '日文', Korean: '韩文' }[speaker.native_language] || speaker.native_language;
        const langLabel = state.language === 'zh-cn' ? langZh : speaker.native_language;
        const card = document.createElement('div');
        card.className = `speaker-card${speaker.name === state.selectedSpeaker ? ' selected' : ''}`;
        card.innerHTML = `
      <div class="speaker-name">${speaker.name.replace('_', ' ')}</div>
      <div class="speaker-lang">${langLabel}</div>
      <div class="speaker-desc">${state.language === 'zh-cn' ? (speaker.descriptionZh || speaker.description) : speaker.description}</div>
    `;
        card.onclick = () => selectSpeaker(speaker.name, card);
        grid.appendChild(card);
    });
}

function selectSpeaker(name, card) {
    state.selectedSpeaker = name;
    state.cvCloneMode = false;
    state.cvSelectedPromptId = null;
    document.querySelectorAll('.speaker-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
}

/**
 * Render saved clone voices into the custom-voice page ("我的克隆语音" section).
 * Selecting one switches the custom-voice generate flow to the clone model.
 */
function renderCvCloneGrid() {
    const group = document.getElementById('cv-clone-group');
    const grid = document.getElementById('cv-clone-grid');
    if (!group || !grid) return;

    grid.innerHTML = '';
    const prompts = state.savedPrompts || [];
    group.style.display = prompts.length ? 'block' : 'none';

    prompts.forEach(p => {
        const label = p.name || (p.refText ? p.refText.slice(0, 50) : t('voiceFallback') + p.id.slice(0, 8));
        const card = document.createElement('div');
        card.className = `speaker-card clone-card${p.id === state.cvSelectedPromptId ? ' selected' : ''}`;
        card.innerHTML = `
      <div class="speaker-name">🎙 ${label}</div>
      <div class="speaker-lang">${t('cloneVoiceTag')}</div>
    `;
        card.onclick = () => selectCvCloneVoice(p.id, card);
        grid.appendChild(card);
    });

    // If the previously selected clone voice no longer exists, fall back to a preset speaker
    if (state.cvCloneMode && !prompts.some(p => p.id === state.cvSelectedPromptId)) {
        state.cvCloneMode = false;
        state.cvSelectedPromptId = null;
        renderSpeakerGrid();
    }
}

function selectCvCloneVoice(promptId, card) {
    state.cvCloneMode = true;
    state.cvSelectedPromptId = promptId;
    // Deselect preset cards
    document.querySelectorAll('#cv-speaker-grid .speaker-card').forEach(c => c.classList.remove('selected'));
    document.querySelectorAll('#cv-clone-grid .speaker-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
}

/**
 * Fetch saved prompts from server
 */
async function fetchSavedPrompts() {
    try {
        const response = await fetch(CONFIG.endpoints.base.prompts, {
            headers: getHeaders(null)
        });
        if (response.ok) {
            const data = await response.json();
            state.savedPrompts = (data.prompts || []).map(p => ({
                id: p.prompt_id,
                name: p.name || null,
                refText: p.ref_text || '',
            }));
        }
    } catch (e) {
        console.error('Failed to fetch saved prompts:', e);
    }
    renderSavedPrompts();
    renderCvCloneGrid();
}

/**
 * Render saved prompts as dropdown
 */
function renderSavedPrompts() {
    const dropdown = document.getElementById('vc-prompts-dropdown');
    const deleteBtn = document.getElementById('vc-delete-prompt-btn');
    if (!dropdown) return;

    const currentVal = state.selectedPromptId || '';
    dropdown.innerHTML = `<option value="">${t('selectSavedVoice')}</option>`;

    state.savedPrompts.forEach(p => {
        const label = p.name || (p.refText ? p.refText.slice(0, 50) : t('voiceFallback') + p.id.slice(0, 8));
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = label;
        dropdown.appendChild(opt);
    });

    // Restore selection if still valid
    if (currentVal && state.savedPrompts.some(p => p.id === currentVal)) {
        dropdown.value = currentVal;
    } else {
        dropdown.value = '';
        state.selectedPromptId = null;
    }

    if (deleteBtn) {
        deleteBtn.disabled = !dropdown.value;
    }
}

/**
 * Initialize saved prompts dropdown handlers
 */
function initSavedPromptsDropdown() {
    const dropdown = document.getElementById('vc-prompts-dropdown');
    const deleteBtn = document.getElementById('vc-delete-prompt-btn');

    if (dropdown) {
        dropdown.onchange = () => {
            state.selectedPromptId = dropdown.value || null;
            if (deleteBtn) deleteBtn.disabled = !dropdown.value;
            if (state.selectedPromptId) {
                showToast(t('usingSavedVoice'), 'info');
            }
        };
    }

    if (deleteBtn) {
        deleteBtn.onclick = () => {
            if (dropdown.value) {
                deletePrompt(dropdown.value);
            }
        };
    }
}

async function deletePrompt(id) {
    try {
        const response = await fetch(`/api/v1/base/prompts/${id}`, {
            method: 'DELETE',
            headers: getHeaders(null)
        });
        if (response.ok) {
            state.savedPrompts = state.savedPrompts.filter(p => p.id !== id);
            if (state.selectedPromptId === id) {
                state.selectedPromptId = null;
            }
            if (state.cvSelectedPromptId === id) {
                state.cvCloneMode = false;
                state.cvSelectedPromptId = null;
            }
            renderSavedPrompts();
            renderCvCloneGrid();
            showToast(t('voiceDeleted'), 'info');
        }
    } catch (e) {
        showToast(t('deleteVoiceFailed'), 'error');
    }
}

/**
 * Save generated voice from CV or VD tab
 */
async function saveGeneratedVoice(prefix) {
    const nameInput = document.getElementById(`${prefix}-save-name`);
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
        showToast(t('voiceNameRequired'), 'warning');
        return;
    }

    const audioData = state.lastGeneratedAudio[prefix];
    if (!audioData) {
        showToast(t('noAudioToSave'), 'warning');
        return;
    }

    const btn = document.getElementById(`${prefix}-save-voice-btn`);
    btn.disabled = true;
    btn.textContent = t('saving');

    try {
        const response = await fetch(CONFIG.endpoints.base.saveVoice, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                name,
                ref_audio_base64: audioData.base64,
                ref_text: audioData.text,
            })
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Save failed'));
        }

        nameInput.value = '';
        await fetchSavedPrompts();
        showToast(t('voiceSavedFmt').replace('{name}', name), 'success');
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = t('saveLibraryBtn');
    }
}

/**
 * Auto-transcribe reference audio using Whisper
 */
async function transcribeAudio() {
    // Determine active audio source
    let audioBase64 = null;
    const uploadTabBtn = document.querySelector('.card-sub-tab[data-target="vc-tab-upload"]');
    const isUploadTab = uploadTabBtn && uploadTabBtn.classList.contains('active');

    if (isUploadTab) {
        audioBase64 = state.uploadedFileBase64;
    } else {
        audioBase64 = state.recordedAudioBase64;
    }

    if (!audioBase64) {
        showToast(t('needUploadOrRecord'), 'warning');
        return;
    }

    const btn = document.getElementById('vc-transcribe-btn');
    const status = document.getElementById('vc-transcribe-status');

    btn.disabled = true;
    btn.textContent = t('transcribing');
    if (status) status.textContent = t('whisperLoading');

    try {
        const response = await fetch(CONFIG.endpoints.base.transcribe, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ ref_audio_base64: audioBase64 })
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(formatApiError(err, 'Transcription failed'));
        }

        const data = await response.json();
        const refTextEl = document.getElementById('vc-ref-text');
        if (refTextEl) refTextEl.value = data.text;
        if (status) status.textContent = t('transcriptionComplete');
        showToast(t('audioTranscribedOk'), 'success');
    } catch (error) {
        if (status) status.textContent = t('transcriptionFailed');
        showToast(error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = t('autoTranscribe');
    }
}

// ============================================
// EVENT HANDLERS
// ============================================

/**
 * Initialize tab navigation
 */
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
        btn.onclick = () => {
            const tabId = btn.dataset.tab;

            // Update active states
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            // Show/hide panels
            document.querySelectorAll('.tab-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            document.getElementById(`panel-${tabId}`).classList.add('active');

            // Refresh API docs panel to match the active tab
            if (document.getElementById('api-docs-panel')?.classList.contains('open')) {
                updateApiDocsPanel();
            }
        };
    });
}

/**
 * Initialize Voice Clone sub-tabs (Upload vs Record)
 */
function initVoiceCloneTabs() {
    const tabs = document.querySelectorAll('.card-sub-tab');
    tabs.forEach(tab => {
        tab.onclick = () => {
            // Deactivate all siblings
            tab.parentElement.querySelectorAll('.card-sub-tab').forEach(t => t.classList.remove('active'));
            // Activate self
            tab.classList.add('active');

            // Hide/Show content
            const targetId = tab.dataset.target;
            const card = tab.closest('.card'); // Correct scoping to card
            const contents = card.querySelectorAll('.card-tab-content');

            contents.forEach(c => c.classList.remove('active'));
            const target = document.getElementById(targetId);
            if (target) target.classList.add('active');
        };
    });
}

/**
 * Initialize character counters
 */
function initCharCounters() {
    const counters = [
        { input: 'cv-text', counter: 'cv-char-count' },
        { input: 'vd-text', counter: 'vd-char-count' },
        { input: 'vc-text', counter: 'vc-char-count' }
    ];

    counters.forEach(({ input, counter }) => {
        const inputEl = document.getElementById(input);
        const counterEl = document.getElementById(counter);

        const update = () => {
            counterEl.textContent = inputEl.value.length;
        };

        inputEl.oninput = update;
        update(); // Initial count
    });
}

/**
 * Initialize speed sliders
 */
function initSpeedSliders() {
    const sliders = ['cv-speed', 'vd-speed', 'vc-speed'];

    sliders.forEach(id => {
        const slider = document.getElementById(id);
        const display = document.getElementById(`${id}-value`);

        slider.oninput = () => {
            display.textContent = parseFloat(slider.value).toFixed(1) + 'x';
        };
    });
}

/**
 * Initialize quick instruction buttons
 */
function initQuickInstructions() {
    document.querySelectorAll('.quick-instruction').forEach(btn => {
        btn.onclick = () => {
            document.getElementById('cv-instruct').value = btn.dataset.value;
        };
    });
}

/**
 * Initialize voice design example prompts
 */
function initExamplePrompts() {
    document.querySelectorAll('.example-prompt').forEach(btn => {
        btn.onclick = () => {
            document.getElementById('vd-instruct').value = btn.dataset.instruct;
        };
    });
}

/**
 * Initialize file upload
 */
function initFileUpload() {
    const zone = document.getElementById('vc-upload-zone');
    const input = document.getElementById('vc-file-input');
    const preview = document.getElementById('vc-upload-preview');
    const fileName = document.getElementById('vc-file-name');
    const fileSize = document.getElementById('vc-file-size');
    const refAudio = document.getElementById('vc-ref-audio');

    // Click to upload
    zone.onclick = () => input.click();

    // Drag and drop
    zone.ondragover = (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
    };

    zone.ondragleave = () => {
        zone.classList.remove('dragover');
    };

    zone.ondrop = async (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');

        const file = e.dataTransfer.files[0];
        if (file) await handleAudioUpload(file);
    };

    // File input change
    input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;

        try {
            state.uploadedFileBase64 = await fileToBase64(file);
            state.uploadedAudioBase64 = state.uploadedFileBase64; // Keep legacy sync for now
            state.selectedPromptId = null; // Clear selected prompt

            // Update preview
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
            refAudio.src = URL.createObjectURL(file);
            preview.classList.add('visible');

            renderSavedPrompts(); // Update selection
            showToast(t('uploadedOk'), 'success');

            // Auto-transcribe the uploaded reference audio
            transcribeAudio();
        } catch (error) {
            showToast(t('processFailed'), 'error');
        }
    };

    async function handleAudioUpload(file) {
        // Validate file type
        if (!file.type.startsWith('audio/')) {
            showToast(t('needAudioFile'), 'error');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            showToast(t('fileTooLarge'), 'error');
            return;
        }

        try {
            state.uploadedAudio = file;
            state.uploadedAudioBase64 = await fileToBase64(file);
            state.selectedPromptId = null; // Clear selected prompt

            // Update preview
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
            refAudio.src = URL.createObjectURL(file);
            preview.classList.add('visible');

            renderSavedPrompts(); // Update selection
            showToast(t('uploadedOk'), 'success');

            // Auto-transcribe the uploaded reference audio
            transcribeAudio();
        } catch (error) {
            showToast(t('processFailed'), 'error');
        }
    }
}

/**
 * Initialize voice recording
 */
function initRecording() {
    const recordBtn = document.getElementById('vc-record-btn');
    const stopBtn = document.getElementById('vc-stop-btn');
    const indicator = document.getElementById('vc-recording-indicator');
    const timeDisplay = document.getElementById('vc-record-time');
    const preview = document.getElementById('vc-upload-preview');
    const fileName = document.getElementById('vc-file-name');
    const fileSize = document.getElementById('vc-file-size');
    const refAudio = document.getElementById('vc-ref-audio');

    let mediaRecorder = null;
    let audioChunks = [];
    let recordingTimer = null;
    let recordingSeconds = 0;

    recordBtn.onclick = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            audioChunks = [];
            recordingSeconds = 0;

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunks.push(e.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });

                // Convert to base64
                state.uploadedAudio = audioFile;
                state.recordedAudioBase64 = await fileToBase64(audioFile);
                state.selectedPromptId = null;

                // Update preview (use dedicated recording preview elements)
                // Assuming elements with IDs vc-record-preview, vc-record-name, vc-record-size, vc-record-audio exist
                const recordPreview = document.getElementById('vc-record-preview');
                const recordName = document.getElementById('vc-record-name');
                const recordSize = document.getElementById('vc-record-size');
                const recorAudio = document.getElementById('vc-record-audio');

                if (recordPreview) {
                    recordName.textContent = t('recordedAudio') || 'Recorded Audio';
                    recordSize.textContent = formatFileSize(audioBlob.size);
                    recorAudio.src = URL.createObjectURL(audioBlob);
                    recordPreview.classList.add('visible');
                } else {
                    // Fallback if elements missing (should not happen with updated HTML)
                    console.warn('Recording preview elements not found');
                }

                // Auto-fill transcript with the recording prompt
                const refTextInput = document.getElementById('vc-ref-text');
                if (refTextInput) {
                    refTextInput.value = RECORDING_PROMPTS[state.language] || RECORDING_PROMPTS.en;
                }

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());

                showToast(t('recordingComplete') || 'Recording complete!', 'success');
            };

            mediaRecorder.start();

            // Update UI
            recordBtn.style.display = 'none';
            stopBtn.style.display = 'flex';
            indicator.style.display = 'flex';

            // Start timer
            recordingTimer = setInterval(() => {
                recordingSeconds++;
                const mins = Math.floor(recordingSeconds / 60);
                const secs = recordingSeconds % 60;
                timeDisplay.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

                // Auto-stop at 60 seconds
                if (recordingSeconds >= 60) {
                    stopBtn.click();
                }
            }, 1000);

            showToast(t('recordingStarted') || 'Recording started...', 'info');
        } catch (error) {
            console.error('Recording error:', error);
            showToast(t('microphoneError') || 'Could not access microphone', 'error');
        }
    };

    stopBtn.onclick = () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
        }

        // Reset UI
        clearInterval(recordingTimer);
        recordBtn.style.display = 'flex';
        stopBtn.style.display = 'none';
        indicator.style.display = 'none';
        timeDisplay.textContent = '0:00';
    };
}

/**
 * Initialize toggle switches
 */
function initToggles() {
    const toggle = document.getElementById('vc-xvector-toggle');
    toggle.onclick = () => {
        toggle.classList.toggle('active');
    };

    // Streaming toggle
    const streamToggle = document.getElementById('vc-streaming-toggle');
    if (streamToggle) {
        streamToggle.onclick = () => {
            streamToggle.classList.toggle('active');
            state.streamingMode = streamToggle.classList.contains('active');

            const hint = document.getElementById('vc-streaming-hint');
            const textArea = document.getElementById('vc-text');
            const charLimit = document.getElementById('vc-char-limit');

            if (state.streamingMode) {
                if (hint) hint.textContent = t('streamingHint');
                if (textArea) textArea.removeAttribute('maxlength');
                if (charLimit) charLimit.textContent = t('unlimited');
            } else {
                if (hint) hint.textContent = t('singleHint');
                if (textArea) textArea.setAttribute('maxlength', '2000');
                if (charLimit) charLimit.textContent = '2000';
            }
        };
    }
}

/**
 * Initialize API key input
 */
function initApiKey() {
    const input = document.getElementById('api-key');
    const toggle = document.getElementById('api-key-toggle');
    const saveBtn = document.getElementById('save-api-key');

    // Load saved key
    input.value = state.apiKey;

    // Toggle visibility
    toggle.onclick = () => {
        input.type = input.type === 'password' ? 'text' : 'password';
        toggle.textContent = input.type === 'password' ? '👁️' : '🙈';
    };

    // Save key
    saveBtn.onclick = () => {
        state.apiKey = input.value.trim();
        localStorage.setItem('qwen-tts-api-key', state.apiKey);
        showToast(t('apiKeySaved'), 'success');
    };
}

/**
 * Initialize button handlers
 */
function initButtons() {
    // Custom Voice
    document.getElementById('cv-generate-btn').onclick = generateCustomVoice;

    // Voice Design
    document.getElementById('vd-generate-btn').onclick = generateVoiceDesign;

    // Voice Clone
    document.getElementById('vc-generate-btn').onclick = cloneVoice;
    document.getElementById('vc-create-prompt-btn').onclick = createVoicePrompt;

    // Save voice buttons (CV/VD)
    const cvSaveBtn = document.getElementById('cv-save-voice-btn');
    if (cvSaveBtn) cvSaveBtn.onclick = () => saveGeneratedVoice('cv');
    const vdSaveBtn = document.getElementById('vd-save-voice-btn');
    if (vdSaveBtn) vdSaveBtn.onclick = () => saveGeneratedVoice('vd');

    // Download current audio (CV/VD/VC)
    ['cv', 'vd', 'vc'].forEach(prefix => {
        const dlBtn = document.getElementById(`${prefix}-download-audio`);
        if (dlBtn) dlBtn.onclick = () => downloadAudio(prefix);
    });

    // Auto-transcribe
    const transcribeBtn = document.getElementById('vc-transcribe-btn');
    if (transcribeBtn) transcribeBtn.onclick = transcribeAudio;

    // Settings
    document.getElementById('refresh-status').onclick = () => {
        checkHealth();
        checkModelsHealth();
    };
    document.getElementById('refresh-cache').onclick = fetchCacheStats;
    document.getElementById('clear-cache').onclick = clearCache;
    document.getElementById('unload-models').onclick = unloadModels;
    const shutdownBtn = document.getElementById('shutdown-backend');
    if (shutdownBtn) shutdownBtn.onclick = shutdownBackend;
    const updateBtn = document.getElementById('check-updates');
    if (updateBtn) updateBtn.onclick = checkModelUpdates;
}

// ============================================
// API DOCS PANEL
// ============================================

/**
 * Get the currently active tab ID
 */
function getActiveTabId() {
    const activeBtn = document.querySelector('.tab-btn.active');
    return activeBtn ? activeBtn.dataset.tab : 'custom-voice';
}

/**
 * Syntax highlight JSON for display
 */
function syntaxHighlightJSON(json) {
    if (typeof json !== 'string') {
        json = JSON.stringify(json, null, 2);
    }
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
        let cls = 'number';
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'key';
                return `<span class="${cls}">${match.slice(0, -1)}</span>:`;
            } else {
                cls = 'string';
            }
        } else if (/true|false/.test(match)) {
            cls = 'boolean';
        } else if (/null/.test(match)) {
            cls = 'null';
        }
        return `<span class="${cls}">${match}</span>`;
    });
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text, buttonElement) {
    try {
        await navigator.clipboard.writeText(text);
        buttonElement.textContent = t('copied');
        buttonElement.classList.add('copied');
        setTimeout(() => {
            buttonElement.textContent = t('copy');
            buttonElement.classList.remove('copied');
        }, 2000);
    } catch (err) {
        showToast(t('copyFailed'), 'error');
    }
}

/**
 * Render API endpoint block
 */
/**
 * Render API endpoint block
 */
function renderEndpointBlock(endpoint, docsAnchor, requestHeaders, requestParams, requestExample, responseExample, description) {
    let html = '';

    // Endpoint badge
    html += `
        <div class="api-endpoint">
            <span class="api-method ${endpoint.method.toLowerCase()}">${endpoint.method}</span>
            <span class="api-path">${endpoint.path}</span>
            ${docsAnchor ? `<a href="/docs${docsAnchor}" target="_blank" class="api-docs-link" title="Open in Swagger UI">↗️</a>` : ''}
        </div>
    `;

    // Description
    if (description) {
        html += `<div class="api-description">${apiText(description)}</div>`;
    }

    // Request Headers
    if (requestHeaders && requestHeaders.length > 0) {
        html += `
            <div class="api-code-block">
                <div class="api-code-label">${t('apiRequestHeaders')}</div>
                <div class="api-headers">
                    ${requestHeaders.map(h => `
                        <div class="api-header-item">
                            <span class="api-header-name">${h.name}</span>
                            <span class="api-header-value">${h.value} <span style="color:var(--text-muted); font-style:italic;">// ${apiText(h.description)}</span></span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Request Parameters Table
    if (requestParams && requestParams.length > 0) {
        html += `
            <div class="api-code-block">
                <div class="api-code-label">${t('apiRequestParams')}</div>
                <div class="api-table-container">
                    <table class="api-table">
                        <thead>
                            <tr>
                                <th>${t('apiName')}</th>
                                <th>${t('apiType')}</th>
                                <th>${t('apiRequired')}</th>
                                <th>${t('apiDescription')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${requestParams.map(p => `
                                <tr>
                                    <td><span class="api-param-name">${p.name}</span></td>
                                    <td><span class="api-param-type">${p.type}</span></td>
                                    <td><span class="api-param-req ${p.required ? 'required' : 'optional'}">${p.required ? t('apiYes') : t('apiNo')}</span></td>
                                    <td><span class="api-param-desc">${apiText(p.description)}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // Request example
    if (requestExample) {
        const requestJson = JSON.stringify(requestExample, null, 2);
        html += `
            <div class="api-code-block">
                <div class="api-code-label">${t('apiRequestBody')}</div>
                <button class="api-copy-btn" onclick="copyToClipboard(\`${requestJson.replace(/`/g, '\\`')}\`, this)">${t('copy')}</button>
                <pre class="api-code">${syntaxHighlightJSON(requestExample)}</pre>
            </div>
        `;
    }

    // Response example
    if (responseExample) {
        html += `
            <div class="api-code-block">
                <div class="api-code-label">${t('apiResponse')}</div>
                <pre class="api-code">${syntaxHighlightJSON(responseExample)}</pre>
            </div>
        `;
    }

    return html;
}

/**
 * Switch between API sub-tabs
 */
function switchApiSubTab(tabId, btnElement) {
    // Hide all contents in this container
    const container = btnElement.closest('.api-content-wrapper'); // We might need a wrapper if we want to scope it
    // Actually simpler: finds sibling .api-sub-tab-content elements?
    // No, ids are unique.

    // Find parent container of tabs to find siblings
    const tabsContainer = btnElement.parentElement;

    // Deactivate all tabs
    tabsContainer.querySelectorAll('.api-sub-tab').forEach(t => t.classList.remove('active'));
    // Activate clicked tab
    btnElement.classList.add('active');

    // Hide all content blocks that belong to these tabs
    // We can traverse up to the common parent and find content divs
    const parent = tabsContainer.parentElement;
    parent.querySelectorAll('.api-sub-tab-content').forEach(c => c.style.display = 'none');

    // Show target content
    document.getElementById(tabId).style.display = 'block';
}

/**
 * Render API docs content for a specific tab
 */
function renderApiDocsContent(tabId) {
    const docs = API_DOCS[tabId];
    if (!docs) return '';

    const baseUrl = window.location.origin;
    let html = '';

    // Handle Sub-tabs
    if (docs.subTabs) {
        html += `<div class="api-description" style="margin-bottom: 1rem;">${apiText(docs.description)}</div>`;

        // Tab Navigation
        html += `<div class="api-sub-tabs">`;
        docs.subTabs.forEach((tab, index) => {
            const isActive = index === 0 ? 'active' : '';
            html += `<button class="api-sub-tab ${isActive}" onclick="switchApiSubTab('${tab.id}', this)">${apiText(tab.label)}</button>`;
        });
        html += `</div>`;

        // Tab Contents
        docs.subTabs.forEach((tab, index) => {
            const display = index === 0 ? 'block' : 'none';
            html += `<div id="${tab.id}" class="api-sub-tab-content" style="display: ${display};">`;

            // Content
            html += `
                <div class="api-section">
                    <h3 class="api-section-title">${apiText(tab.title)}</h3>
                    <p class="api-description">${apiText(tab.description)}</p>
                    ${renderEndpointBlock(tab.endpoint, tab.docsAnchor, tab.requestHeaders, tab.requestParams, tab.requestExample, tab.responseExample)}
                </div>
            `;

            // Response Headers
            if (tab.responseHeaders && tab.responseHeaders.length > 0) {
                html += `
                    <div class="api-section">
                        <h3 class="api-section-title">${t('apiResponseHeaders')}</h3>
                        <div class="api-headers">
                            ${tab.responseHeaders.map(h => `
                                <div class="api-header-item">
                                    <span class="api-header-name">${h.name}</span>
                                    <span class="api-header-value">${apiText(h.description)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }

            // cURL Example
            if (tab.curlExample) {
                const curlWithUrl = tab.curlExample.replace(/\{\{baseUrl\}\}/g, baseUrl);
                html += `
                    <div class="api-section">
                        <h3 class="api-section-title">${t('apiCurl')}</h3>
                        <div class="api-code-block">
                            <button class="api-copy-btn" onclick="copyToClipboard(\`${curlWithUrl.replace(/`/g, '\\`')}\`, this)">${t('copy')}</button>
                            <pre class="api-code">${curlWithUrl}</pre>
                        </div>
                    </div>
                `;
            }

            html += `</div>`;
        });

        return html;
    }

    // Default Rendering (Single Page) - KEEP EXISTING LOGIC
    // Main section
    html += `
        <div class="api-section">
            <h3 class="api-section-title">${apiText(docs.title)}</h3>
            <p class="api-description">${apiText(docs.description)}</p>
            ${renderEndpointBlock(docs.endpoint, docs.docsAnchor, docs.requestHeaders, docs.requestParams, docs.requestExample, docs.responseExample)}
        </div>
    `;

    // Response headers
    if (docs.responseHeaders && docs.responseHeaders.length > 0) {
        html += `
            <div class="api-section">
                <h3 class="api-section-title">${t('apiResponseHeaders')}</h3>
                <div class="api-headers">
                    ${docs.responseHeaders.map(h => `
                        <div class="api-header-item">
                            <span class="api-header-name">${h.name}</span>
                            <span class="api-header-value">${apiText(h.description)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // cURL example
    if (docs.curlExample) {
        const curlWithUrl = docs.curlExample.replace(/\{\{baseUrl\}\}/g, baseUrl);
        html += `
            <div class="api-section">
                <h3 class="api-section-title">${t('apiCurl')}</h3>
                <div class="api-code-block">
                    <button class="api-copy-btn" onclick="copyToClipboard(\`${curlWithUrl.replace(/`/g, '\\`')}\`, this)">${t('copy')}</button>
                    <pre class="api-code">${curlWithUrl}</pre>
                </div>
            </div>
        `;
    }

    // Additional endpoints
    if (docs.additionalEndpoints && docs.additionalEndpoints.length > 0) {
        docs.additionalEndpoints.forEach(ep => {
            html += `
                <div class="api-section">
                    <h3 class="api-section-title">${apiText(ep.title)}</h3>
                    ${renderEndpointBlock(ep.endpoint, ep.docsAnchor, ep.requestHeaders, ep.requestParams, ep.requestExample, ep.responseExample, ep.description)}
                    ${ep.curlExample ? `
                        <div class="api-code-block" style="margin-top: 1rem;">
                            <div class="api-code-label">${t('apiCurl')}</div>
                            <button class="api-copy-btn" onclick="copyToClipboard(\`${ep.curlExample.replace(/\{\{baseUrl\}\}/g, baseUrl).replace(/`/g, '\\`')}\`, this)">${t('copy')}</button>
                            <pre class="api-code">${ep.curlExample.replace(/\{\{baseUrl\}\}/g, baseUrl)}</pre>
                        </div>
                    ` : ''}
                </div>
            `;
        });
    }

    return html;
}

/**
 * Update API docs panel content
 */
function updateApiDocsPanel() {
    const content = document.getElementById('api-docs-content');
    const tabId = getActiveTabId();
    content.innerHTML = renderApiDocsContent(tabId);
}

/**
 * Toggle API docs panel
 */
function toggleApiDocsPanel(forceOpen = null) {
    const panel = document.getElementById('api-docs-panel');
    const toggle = document.getElementById('api-docs-toggle');

    const isOpen = forceOpen !== null ? forceOpen : !panel.classList.contains('open');

    panel.classList.toggle('open', isOpen);
    toggle.classList.toggle('open', isOpen);

    if (isOpen) {
        updateApiDocsPanel();
    }

    // Save state to localStorage
    localStorage.setItem('qwen-tts-api-docs-open', isOpen ? 'true' : 'false');
}

/**
 * Initialize API docs panel
 */
function initApiDocsPanel() {
    const toggle = document.getElementById('api-docs-toggle');
    const closeBtn = document.getElementById('api-docs-close');

    // Toggle button click
    toggle.onclick = () => toggleApiDocsPanel();

    // Close button click
    closeBtn.onclick = () => toggleApiDocsPanel(false);

    // Update content when tab changes (extend existing tab click handlers)
    document.querySelectorAll('.tab-btn').forEach(btn => {
        const existingHandler = btn.onclick;
        btn.onclick = (e) => {
            if (existingHandler) existingHandler.call(btn, e);
            // Update API docs if panel is open
            const panel = document.getElementById('api-docs-panel');
            if (panel.classList.contains('open')) {
                setTimeout(updateApiDocsPanel, 50);
            }
        };
    });

    // Restore panel state from localStorage
    const wasOpen = localStorage.getItem('qwen-tts-api-docs-open') === 'true';
    if (wasOpen) {
        toggleApiDocsPanel(true);
    }

    // Initial content render
    updateApiDocsPanel();
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI components
    initTabs();
    initVoiceCloneTabs();
    initCharCounters();
    initSpeedSliders();
    initQuickInstructions();
    initExamplePrompts();
    initFileUpload();
    initRecording();
    initToggles();
    initApiKey();
    initButtons();
    initApiDocsPanel();

    // Render components
    renderSpeakerGrid();
    initSavedPromptsDropdown();
    fetchSavedPrompts();

    // Initialize language
    switchLanguage(state.language);

    // Initial API checks
    checkHealth();
    checkModelsHealth();
    fetchCacheStats();

    console.log('🎙️ 老猫的TTS工具箱 initialized');
});

