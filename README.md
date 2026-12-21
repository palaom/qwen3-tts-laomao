# 老猫的TTS工具箱 · Qwen3-TTS 1.7B MLX 本地 WebUI

[English](README.en.md) ｜ 简体中文

在 Apple Silicon Mac 上本地运行 Qwen3-TTS 1.7B 的网页工具箱，基于 MLX 加速，**全程离线推理、数据不出本机**。提供文字转语音、参考音频语音克隆、音色设计与录音转写等功能，带图形化启动器，无需记忆命令行。

## 功能特性

- **三种合成模式**
  - 基础 TTS：直接输入文字转语音
  - 自定义语音（CustomVoice）：上传参考音频，克隆音色并合成
  - 音色设计（VoiceDesign）：按描述生成目标音色
- **参考音频自动转写**：上传后本地 Whisper 自动识别文字（语言默认自动检测）
- **克隆音色管理**：保存的克隆语音可在自定义语音中直接复用、随时选择
- **本地 WebUI**：浏览器访问，手机/平板可在同一局域网内使用
- **一键启停**：图形化 `.app` 启动器；网页顶栏可一键检查模型更新、一键关停后端
- **模型自动下载**：首次运行自动拉取权重，不随仓库分发

## 系统要求

- Mac with Apple Silicon（M 系列芯片，MLX 通过 Metal 加速）
- 参考开发环境：M2 Max / 32 GB 统一内存 / macOS 14 及以上
- 磁盘空间：模型权重约 6.5 GB（首次运行下载）
- 日常合成无需联网；仅首次下载模型、检查更新时需要网络

## 快速开始（首次部署）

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

> 国内网络可设置 Hugging Face 镜像加速下载：`export HF_ENDPOINT="https://hf-mirror.com"`
>
> 仓库**不含**模型权重与虚拟环境；`models/`、`voices/saved/`、`.venv/` 均为运行时本地生成，不随代码分发。

## 启动 / 停止

- **启动**：双击项目根目录 `老猫的TTS工具箱.app`（已在运行则直接打开页面，不重复拉起），后端就绪后自动打开浏览器，不弹终端。
- **停止**：网页顶栏右上角红色电源按钮（退出整个后端进程），或终端执行 `pkill -f "uvicorn server:app"`。

也可通过命令行手动启动：

```bash
cd "<项目目录>/qwen3-mlx-webui/app"
export HF_ENDPOINT="https://hf-mirror.com"
.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 7860
```

## 访问地址

- 本机：`http://127.0.0.1:7860/`
- 局域网设备（手机/平板）：`http://<Mac 局域网 IP>:7860/`，需与 Mac 连接同一 Wi-Fi，并在 macOS 防火墙放行 Python 入站连接。

## 模型说明

模型权重保存在项目目录外的 `~/.cache/huggingface/hub/`，首次运行自动下载，使用的 MLX 量化版本包括：

- `mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit`
- `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit`
- `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit`
- `mlx-community/whisper-small-mlx-q4`（参考音频转写）

顶栏的「检查更新」按钮会联网检查并拉取最新模型到本地。**更新模型不会影响已保存的克隆语音**，它们独立存储在 `voices/saved/`。

## 目录结构

```
老猫的TTS/
├── 老猫的TTS工具箱.app        # 启动器（双击拉起后端并打开浏览器，路径自定位、可整体迁移）
├── cleanup.sh                # 完整清除脚本
├── README.md / README.en.md  # 中英文说明
├── assets/                   # 应用图标等资源
└── qwen3-mlx-webui/
    └── app/
        ├── server.py         # FastAPI 后端（运行入口）
        ├── requirements.txt  # 依赖清单
        ├── static/           # 前端 HTML / JS / CSS
        ├── models/           # 模型软链（运行时生成，指向 HF 缓存）
        ├── voices/           # 克隆语音（运行时生成，不随仓库分发）
        └── outputs/          # 合成音频输出（运行时生成）
```

## 完整清除

运行项目根目录 `cleanup.sh`（加 `--with-uv` 可连同 uv 工具链一起删除）。模型缓存位于 `~/.cache/huggingface/`，如需彻底清理请手动删除。

## 致谢与来源

本项目基于 Blizaine 的开源 WebUI 二次开发（汉化、功能扩展、启动器封装）：

- <https://github.com/Blizaine/Qwen3-TTS-MLX-WebUI-Enhanced>
- <https://github.com/Blizaine/qwen3-tts-apple-silicon>

推理框架：[mlx-audio](https://github.com/Blaizzy/mlx-audio)

模型权重版权归 Alibaba Cloud / Qwen 团队所有，MLX 量化版来自 [mlx-community](https://huggingface.co/mlx-community)，权重不随本仓库分发，首次运行自动下载。

## 许可证与免责

- 上游仓库未附带 LICENSE，本项目仅用于个人学习与技术研究；如认为内容侵权，请联系，将及时处理。
- 模型权重遵循各自发布方的许可协议，商用请遵守 Qwen 及 mlx-community 的相关条款。
