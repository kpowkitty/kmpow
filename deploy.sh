#!/bin/sh
# Test, build and upload a release (frontend build + backend code) to the server's staging folder, then print
# the commands that install it in the jail (done by hand, as root on the server).
#
# Needs a Host alias in ~/.ssh/config (the server's address lives there, not here), e.g.:
#   Host kmpow
#       HostName <server ip>
#       User <your user on the server>
#       IdentityFile ~/.ssh/<your key>
#       IdentitiesOnly yes
# Then: DEPLOY_HOST=kmpow ./deploy.sh
set -eu

: "${DEPLOY_HOST:?set DEPLOY_HOST to a Host alias in ~/.ssh/config}"
STAGING=deploy # in the server user's home

# Key auth only (never a password prompt); host key checking stays on.
SSH_OPTS='-o BatchMode=yes'

cd "$(dirname "$0")"

if [ -n "$(git status --porcelain)" ]; then
    echo 'deploy: uncommitted changes; commit or stash them first' >&2
    exit 1
fi
COMMIT=$(git rev-parse --short=12 HEAD)
RELEASE="release-$COMMIT"

echo "==> Tests, lint and build checks ($COMMIT)"
python3 tests/run.py ci

echo '==> Building the frontend'
rm -rf build
docker run --rm --userns=keep-id -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/app -w /app \
    docker.io/library/node:24-slim sh -c 'yarn install --immutable && yarn build'

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir "$TMP/$RELEASE"
cp -R build "$TMP/$RELEASE/build"
# Committed files only, from the tested commit: no .env, venv, collected static or stray migrations.
git archive --format=tar HEAD backend scripts/copy_old_data.sh | tar -x -C "$TMP/$RELEASE"

TARBALL="$RELEASE.tar.gz"
tar -czf "$TMP/$TARBALL" -C "$TMP" "$RELEASE"
LOCAL_SUM=$(sha256sum "$TMP/$TARBALL" | cut -d' ' -f1)

echo "==> Uploading to $DEPLOY_HOST:~/$STAGING/"
# shellcheck disable=SC2086
ssh $SSH_OPTS "$DEPLOY_HOST" "mkdir -p '$STAGING' && chmod 700 '$STAGING'"
# shellcheck disable=SC2086
scp $SSH_OPTS "$TMP/$TARBALL" "$DEPLOY_HOST:$STAGING/"

# shellcheck disable=SC2086
REMOTE_SUM=$(ssh $SSH_OPTS "$DEPLOY_HOST" "sha256 -q '$STAGING/$TARBALL'")
if [ "$LOCAL_SUM" != "$REMOTE_SUM" ]; then
    echo "deploy: checksum mismatch after upload (local $LOCAL_SUM, server $REMOTE_SUM)" >&2
    exit 1
fi

# shellcheck disable=SC2086
ssh $SSH_OPTS "$DEPLOY_HOST" "cd '$STAGING' && rm -rf '$RELEASE' && tar -xzf '$TARBALL' && rm '$TARBALL'"

echo
echo "==> Uploaded and verified: ~/$STAGING/$RELEASE on $DEPLOY_HOST (install steps: README.md, Deploy)"
