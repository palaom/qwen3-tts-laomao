#!/bin/bash
# 完整清除本次所有"老猫的TTS工具箱"本地部署（旧 mlx-audio 服务 + Blizaine 三模式 WebUI）
# 用法: bash cleanup.sh   （加 --with-uv 可连同 uv 工具链一起删除）
set -e
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> 停止所有相关服务进程..."
pkill -f mlx_audio.server 2>/dev/null || true
pkill -f "uvicorn server:app" 2>/dev/null || true
# 兜底：按端口杀
for port in 7860 3000 8000; do
  pid="$(lsof -nP -iTCP:$port 2>/dev/null | grep LISTEN | awk '{print $2}' | head -1)"
  [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
done

echo "==> 项目目录: $PROJECT_DIR"
echo "==> 删除旧 mlx-audio 环境与产物..."
rm -rf "$PROJECT_DIR/.venv" "$PROJECT_DIR/output" "$PROJECT_DIR/logs" \
       "$PROJECT_DIR/server.log" "$PROJECT_DIR/test_qwen3tts.py" \
       "$PROJECT_DIR/README.md"

echo "==> 删除 Blizaine WebUI 仓库（含其独立 venv、模型软链、样音、日志）..."
rm -rf "$PROJECT_DIR/qwen3-mlx-webui"

echo "==> 删除封装的 App 与图标归档..."
rm -rf "$PROJECT_DIR/老猫的TTS工具箱.app" "$PROJECT_DIR/assets"

echo "==> 删除所有 MLX TTS 模型缓存..."
for d in \
  "models--mlx-community--Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit" \
  "models--mlx-community--Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit" \
  "models--mlx-community--Qwen3-TTS-12Hz-1.7B-Base-8bit" \
  "models--mlx-community--Qwen3-TTS-12Hz-0.6B-CustomVoice-8bit" \
  "models--mlx-community--Qwen3-TTS-12Hz-0.6B-Base-8bit" \
  "models--mlx-community--whisper-tiny" \
  "models--mlx-community--whisper-small-mlx-q4" ; do
  rm -rf "$HOME/.cache/huggingface/hub/$d"
done

if [ "$1" = "--with-uv" ]; then
  echo "==> 删除 uv 工具链与自携带 Python..."
  rm -rf "$HOME/.local/bin/uv" "$HOME/.local/bin/uvx" "$HOME/.local/share/uv"
else
  echo "==> 保留 uv 工具链（如需一并删除，加 --with-uv）"
fi

echo "==> 删除本清理脚本..."
rm -f "$PROJECT_DIR/cleanup.sh"
echo "==> 清除完成。"
