#!/bin/zsh
cd "${0:A:h}"
export PATH="/Applications/ChatGPT.app/Contents/Resources:/opt/homebrew/bin:/usr/local/bin:$PATH"
exec node server.mjs --lan --open
