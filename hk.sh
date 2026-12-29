#!/bin/bash
set -eu
root=$PWD
cd cache/HarnessKit-1.18.2
mkdir -p dist
tar cf - Cargo* crates dist | docker exec -i telide-rust tar xf -
stage=$(mktemp -d)
cp -r crates "$stage/"
(cd "$stage" && python3 "$root/patch-hk.py" && tar cf - crates) | docker exec -i telide-rust tar xf -
docker exec telide-rust env OPENSSL_NO_VENDOR=1 CARGO_HTTP_CAINFO=/tmp/ca.crt CARGO_PROFILE_RELEASE_OPT_LEVEL=0 CARGO_PROFILE_RELEASE_LTO=false cargo build --locked --release -p hk-cli -j2
docker exec telide-rust strip target/release/hk
docker cp telide-rust:/src/target/release/hk ../hk
