#!/bin/bash
set -eu
mkdir -p cache
cd cache
get(){ if [ ! -f "$1" ]; then curl -fLsS --retry 3 "$2" -o "$1.part"; mv "$1.part" "$1"; fi; }
base=https://github.com/VSCodium/vscodium/releases/download/1.143.17232
get base.deb "$base/codium_1.143.17232_amd64.deb"
get remote.tgz "$base/vscodium-reh-linux-x64-1.143.17232.tar.gz"
get clang.zip https://github.com/clangd/clangd/releases/download/23.1.0/clangd-linux-23.1.0.zip
get hk.tar.gz https://codeload.github.com/RealZST/HarnessKit/tar.gz/refs/tags/v1.18.2
get open-remote-ssh.vsix https://open-vsx.org/api/jeanp413/open-remote-ssh/0.6.2/file/jeanp413.open-remote-ssh-0.6.2.vsix
get vscode-clangd.vsix https://open-vsx.org/api/llvm-vs-code-extensions/vscode-clangd/0.6.0/file/llvm-vs-code-extensions.vscode-clangd-0.6.0.vsix
sha256sum -c ../SHA256SUMS
if [ ! -d HarnessKit-1.18.2 ]; then tar xf hk.tar.gz; fi
