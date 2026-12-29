#!/bin/bash
# Disposable Xvfb laboratory only. Never use this mode on development machines.
set -eu
cd "$HOME"
d=$(mktemp -d)
echo 'int main(void) {return 0;}' > "$d/main.c"
args=("$d")
if [[ ${1:-local} == ssh ]]; then
 args=(--folder-uri "vscode-remote://ssh-remote+127.0.0.1$d")
fi
mkdir -p "$d-profile/User"
cp /opt/telide/defaults.json "$d-profile/User/settings.json"
export PATH="/opt/telide/clang/bin:$PATH"
timeout 70 xvfb-run -a /opt/telide/bin/codium --disable-extension Anthropic.claude-code --no-sandbox --disable-gpu --disable-workspace-trust --verbose --user-data-dir "$d-profile" --extensionDevelopmentPath=/tmp/probe --extensionTestsPath=/tmp/probe/run.js "${args[@]}"
