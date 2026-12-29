#!/bin/bash
set -euo pipefail
umask 022
bash fetch.sh
stage=$(mktemp -d)
dpkg-deb -x cache/base.deb "$stage/base"
pkg=$stage/pkg
root=$pkg/opt/telide
mkdir -p "$pkg"/{DEBIAN,opt,etc/telide,usr/bin,usr/share/{applications,pixmaps,doc/telide}}
mv "$stage/base/usr/share/codium" "$root"
app=$root/resources/app
ext=$app/extensions
jq '.nameShort="TelIDE"|.nameLong="TelIDE"|.applicationName="telide"|.dataFolderName=".telide"|.serverDataFolderName=".telide-server-v2"|.urlProtocol="telide"|.linuxIconName="telide"|del(.updateUrl,.extensionsGallery,.reportIssueUrl,.sendASmile,.aiConfig)' "$app/product.json" > "$stage/product"
mv "$stage/product" "$app/product.json"
python3 patch-sessions.py "$app"
convert -size 256x256 xc:none -fill "#102539" -draw "roundrectangle 0,0 255,255 54,54" -fill "#43dfbf" -draw "rectangle 39,56 217,93 rectangle 109,93 147,207" -fill white -draw "polygon 44,149 78,119 78,145 63,159 78,173 78,199 44,169 polygon 212,149 178,119 178,145 193,159 178,173 178,199 212,169" "$app/resources/linux/code.png"
install -m644 icon.svg "$pkg/usr/share/pixmaps/telide.svg"
for id in open-remote-ssh vscode-clangd; do
 unzip -q "cache/$id.vsix" -d "$stage/$id"
 mv "$stage/$id/extension" "$ext/$id"
done
cp -r core "$ext/telide-core"
cp -r ui "$ext/telide-desk"
chmod 755 "$ext/telide-desk/connect"
gcc -Wall -Werror -O2 core/quota.c -o "$ext/telide-core/quota"
python3 patch-ssh.py "$ext/open-remote-ssh/lib"
install -m755 cache/hk "$ext/telide-core/hk"
install -m755 telide "$pkg/usr/bin/telide"
install -m755 prepare-ssh "$pkg/usr/bin/telide-ssh"
install -m755 claude "$root/claude"
install -m644 defaults.json "$root/"
install -m644 policy.json "$pkg/etc/telide/"
cp cache/remote.tgz "$root/"
unzip -q cache/clang.zip -d "$stage"
mv "$stage/clangd_23.1.0" "$root/clang"
cp cache/HarnessKit-1.18.2/LICENSE "$pkg/usr/share/doc/telide/HarnessKit-LICENSE"
cp rust-licenses.txt patch-hk.py SHA256SUMS "$pkg/usr/share/doc/telide/"
chmod -R a+rX,go-w "$pkg"
chmod 4755 "$root/chrome-sandbox"
cat > "$pkg/DEBIAN/control" <<END
Package: telide
Version: 0.2.2~internal1
Architecture: amd64
Maintainer: TelIDE Lab <lab@example.invalid>
Depends: $(dpkg-deb -f cache/base.deb Depends), openssh-client, jq, curl, libssl3 | libssl3t64
Description: TelIDE internal integration prototype
END
echo /etc/telide/policy.json > "$pkg/DEBIAN/conffiles"
cat > "$pkg/usr/share/applications/telide.desktop" <<END
[Desktop Entry]
Name=TelIDE
Type=Application
Icon=telide
Exec=/usr/bin/telide %F
Categories=Development;IDE;
Terminal=false
END
dpkg-deb --root-owner-group -Zzstd -z3 --build "$pkg" telide-0.2.2-amd64.deb
