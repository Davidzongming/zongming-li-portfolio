#!/bin/zsh
# Double-click in Finder to open the local content editor.
cd -- "${0:A:h}" || exit 1

if curl -fs --max-time 2 http://127.0.0.1:4186/api/editor/session >/dev/null; then
  open 'http://127.0.0.1:4186/?edit=1'
  exit 0
fi

if ! command -v npm >/dev/null; then
  echo '需要安装 Node.js 才能启动本地编辑器。'
  read '?按回车关闭窗口…'
  exit 1
fi

(
  for editor_attempt in {1..30}; do
    if curl -fs --max-time 1 http://127.0.0.1:4186/api/editor/session >/dev/null; then
      open 'http://127.0.0.1:4186/?edit=1'
      exit 0
    fi
    sleep 0.2
  done
) &

EDITOR_PORT=4186 npm run edit
