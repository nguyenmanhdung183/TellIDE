#!/bin/bash
# Run as a dedicated non-root lab user in a fresh Ubuntu 24.04 container.
set -euo pipefail
test "$(id -u)" != 0
test "$(dpkg-query -W -f='${Version}' telide)" = '0.1.0~internal2'
test "$(jq -r .allowCloud /etc/telide/policy.json)" = false
telide --version | grep -Fx '1.143.17232'
cfg="$HOME/.config/TelIDE/User/settings.json"
jq -e '.["telemetry.telemetryLevel"]=="off" and .["extensions.autoUpdate"]==false and .["remote.SSH.verifyKnownHosts"]=="reject"' "$cfg"
before=$(sha256sum "$cfg")
telide --version >/dev/null
test "$before" = "$(sha256sum "$cfg")"
for name in open-remote-ssh vscode-clangd mermaid-markdown-features telide-core; do
 test -r /opt/telide/resources/app/extensions/$name/package.json
done
dir=$(mktemp -d)
echo 'int main(void) {return 0;}' > "$dir/main.c"
/opt/telide/clang/bin/clangd --check="$dir/main.c" 2>&1 | grep '0 errors'
test ! -e "$HOME/.vscode-oss/extensions/anthropic.claude-code"
if telide-ssh '-invalid'; then exit 1; fi
echo 'PASS smoke'
