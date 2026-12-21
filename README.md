# 老猫的TTS工具箱 · 1.7B MLX 本地部署说明（Apple Silicon）

## 机器
- MacBook Pro，M2 Max，32 GB 统一内存，macOS 27.3

## 运行链路
- 后端：FastAPI + uvicorn，监听 `0.0.0.0:7860`（本机回环 + 局域网均可访问）
- 前端：纯静态页面（`app/static/`）
  - 本机访问：`http://127.0.0.1:7860/`（`/demo` 为兼容旧书签的别名，同样可访问）
  - 局域网设备（手机/平板）：`http://<Mac 局域网 IP>:7860/`，例如 `http://192.168.31.48:7860/`；手机需与 Mac 连同一 Wi-Fi，macOS 防火墙需放行 Python 入站连接
- 模型：Qwen3-TTS 1.7B MLX（CustomVoice / VoiceDesign / Base 克隆），Whisper small 用于参考音频转写
- 运行时：Python 3.12.16 隔离 venv（`app/.venv`），mlx-audio + MLX

## 目录结构
```
老猫的TTS/
├── 老猫的TTS工具箱.app           # 正式启动器（双击拉起后端、就绪后自动打开浏览器，不弹终端）
├── cleanup.sh                   # 完整清除脚本
├── README.md                    # 本说明
├── assets/
│   ├── 老猫TTS图标.png           # 应用图标母图
│   └── pinokio/                 # 未启用的第三方 Pinokio 启动器配套（归档）
└── qwen3-mlx-webui/
    └── app/
        ├── server.py            # FastAPI 后端（当前运行入口）
        ├── requirements.txt
        ├── static/              # 前端 HTML / JS / CSS
        ├── models/              # 模型软链（指向 HF 缓存快照）
        ├── voices/saved/        # 已保存的克隆语音（audio.wav + metadata.json，需保留）
        └── .venv/               # 后端隔离 Python 环境
```

## 启动 / 停止
- 启动：双击 `老猫的TTS工具箱.app`（已在运行则直接打开页面，不重复拉起）；或终端执行
  ```bash
  cd "<本项目目录>/qwen3-mlx-webui/app"
  export HF_ENDPOINT="https://hf-mirror.com"
  .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 7860
  ```
- 停止：网页顶栏右上角红色 ⏻ 按钮（退出整个后端进程），或 `pkill -f "uvicorn server:app"`。

## 模型缓存（项目目录外，勿当垃圾删）
- 位置：`~/.cache/huggingface/hub/`（3 个 TTS 模型 + Whisper，约 6.5 G）
- 模型本体在 `blobs/`，删除后需重新下载；`app/models/` 内是指向缓存快照的软链。

## 项目目录外的其他依赖（换机迁移时一并处理）
| 外部项 | 位置 | 大小 | 作用 | 缺失后果 |
|---|---|---|---|---|
| MLX TTS / Whisper 模型权重 | `~/.cache/huggingface/hub/` | 约 6.5 G | 真正的模型本体 | 无法出音，需联网重新下载（走 hf-mirror） |
| uv 携带的 CPython 3.12 | `~/.local/share/uv/python/` | 含在 uv 目录内 | venv 的解释器本体（`.venv/bin/python` 指向它） | 解释器丢失则后端起不来 |
| uv 工具链 | `~/.local/bin/uv` | 约 28 MB | 仅在重建环境 / 装包时使用，日常启动不依赖 | 不影响现有服务，只影响重装 |

- 不依赖 Homebrew；venv 内原生库未链接 `/opt/homebrew`。
- 系统层面仅需 macOS + Apple Silicon（MLX 跑 Metal）；日常出音不用网，仅首次下模型 / 检查更新 / 换模型时连 HF 镜像。
- **换机直接跑**：把上述外部缓存放到对应位置，或在新机联网重新下载模型、由部署流程重建 venv。

## 完整清除
运行同目录 `cleanup.sh`（加 `--with-uv` 可连同 uv 工具链一起删除）。

## 首次部署（新用户）
```bash
# 1. 安装 uv（Python 环境管理器）
curl -LsSf https://astral.sh/uv/install.sh | sh
# 2. 进入应用目录，创建 Python 3.12 虚拟环境
cd qwen3-mlx-webui/app
uv venv --python 3.12
# 3. 安装依赖
uv pip install -r requirements.txt
# 4. 双击项目根目录「老猫的TTS工具箱.app」，模型首次运行自动下载
```
> 仓库不含模型权重与虚拟环境；`models/`、`voices/saved/`、`.venv/` 均为运行时本地生成，不随代码分发。

## 致谢与来源
- 本项目基于 Blizaine 的开源 WebUI 二次开发（汉化、功能扩展、启动器封装）：
  - https://github.com/Blizaine/Qwen3-TTS-MLX-WebUI-Enhanced
  - https://github.com/Blizaine/qwen3-tts-apple-silicon
- 推理框架：[mlx-audio](https://github.com/Blaizzy/mlx-audio)
- 模型权重：Qwen3-TTS 版权归 Alibaba Cloud / Qwen 团队所有，MLX 量化版来自 [mlx-community](https://huggingface.co/mlx-community)，权重不随本仓库分发，首次运行自动下载。

## 许可证与免责
- 上游仓库未附带 LICENSE，本项目仅用于个人学习与技术研究；如认为内容侵权，请联系，将及时处理。
- 模型权重遵循各自发布方的许可协议，商用请遵守 Qwen 及 mlx-community 的相关条款。
