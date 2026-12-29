#!/bin/bash
# Only in new disposable Ubuntu Docker container telide-clean.
set -euo pipefail
box=telide-clean
for f in probe test-gui.sh auth-test.js smoke.sh; do docker cp "$f" "$box:/tmp/"; done
docker exec -u ubuntu "$box" bash /tmp/smoke.sh
docker exec -u ubuntu "$box" env ELECTRON_RUN_AS_NODE=1 /opt/telide/codium /tmp/auth-test.js /opt/telide/resources/app/extensions/telide-core/hk
docker exec "$box" bash -c 'DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends xvfb xauth openssh-server > /tmp/extra.log
mkdir -p /run/sshd
chmod 755 /run/sshd
/usr/sbin/sshd -o ListenAddress=127.0.0.1 -o PasswordAuthentication=no'
docker exec -u ubuntu "$box" bash -ec '
mkdir -m700 ~/.ssh
ssh-keygen -q -t ed25519 -N "" -f ~/.ssh/id_ed25519
cp ~/.ssh/id_ed25519.pub ~/.ssh/authorized_keys
if ssh -o StrictHostKeyChecking=yes -o BatchMode=yes 127.0.0.1 true; then exit 1; fi
echo "127.0.0.1 $(cat /etc/ssh/ssh_host_ed25519_key.pub)" > ~/.ssh/known_hosts
telide-ssh 127.0.0.1'
for mode in local ssh; do
 docker exec -u ubuntu "$box" bash /tmp/test-gui.sh "$mode" >"/tmp/gui-$mode" 2>&1 || echo "Failed: $mode"
 grep -E 'PASS |AssertionError|Missing C symbol' "/tmp/gui-$mode" |cut -c1-160 || true
done
