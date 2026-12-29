#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
dest=$(mktemp -d "${TMPDIR:-/tmp}/telide-source.XXXXXXXX")
echo "Build directory: $dest"
copy_tree(){
  git ls-files -z -- "$1/" | tar --null --no-recursion -T - -cf - | tar -xf - --strip-components=2 -C "$2"
}
copy_tree upstream/vscodium "$dest"
mkdir "$dest/vscode"
copy_tree upstream/vscode "$dest/vscode"
(
 cd "$dest/vscode"
 git init -q
 git -c core.autocrlf=false add -f .
 git -c user.name='TelIDE Local' -c user.email='local@example.invalid' commit -qm 'Local Code OSS snapshot'
)
cd "$dest"
export MS_TAG=$(jq -r .tag upstream/stable.json)
export MS_COMMIT=$(git -C vscode rev-parse HEAD)
export RELEASE_VERSION=1.143.17232
export BUILD_SOURCEVERSION=$(echo "$RELEASE_VERSION"|sha1sum|cut -d' ' -f1)
printf 'export MS_TAG=%q\nexport MS_COMMIT=%q\nexport RELEASE_VERSION=%q\nexport BUILD_SOURCEVERSION=%q\n' "$MS_TAG" "$MS_COMMIT" "$RELEASE_VERSION" "$BUILD_SOURCEVERSION" >dev/build.env
printf 'cd %q && bash dev/build.sh -s\n' "$dest"
