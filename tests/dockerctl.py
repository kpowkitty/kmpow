"""
Shared Docker Compose helper for the test and seed CLIs.
"""

import os
import subprocess
import sys
import time
from pathlib import Path

COMPOSE_FILE = Path(__file__).resolve().parent / 'docker' / 'compose.yml'

# Separate projects so tearing down tests can never touch the dev database.
TEST_PROJECT = 'kmpow-tests'
DEV_PROJECT = 'kmpow-dev'


def host_ids():
    # Lets containers that write into the checkout create files owned by you.
    if not hasattr(os, 'getuid'):
        return {}
    return {'HOST_UID': str(os.getuid()), 'HOST_GID': str(os.getgid())}


def compose(project, *args, check=True, quiet=False):
    cmd = ['docker', 'compose', '-p', project, '-f', str(COMPOSE_FILE), *args]
    output = subprocess.DEVNULL if quiet else None
    return subprocess.run(cmd, check=check, env={**os.environ, **host_ids()}, stdout=output, stderr=output).returncode


def start_db(project, service, *options, timeout=60):
    # Starts the database and polls Postgres itself instead of a compose healthcheck: Podman runs healthchecks only under systemd.
    # Over TCP, because the image's first-run setup server listens on the socket only.
    # options: global compose flags, e.g. ('--profile', 'dev').
    compose(project, *options, 'up', '--detach', service)
    deadline = time.monotonic() + timeout
    while compose(project, *options, 'exec', '-T', service, 'pg_isready', '-h', '127.0.0.1', check=False, quiet=True) != 0:
        if time.monotonic() > deadline:
            sys.exit(f'{service} was not accepting connections after {timeout}s')
        time.sleep(1)
