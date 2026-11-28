#!/usr/bin/env python3
"""
Local backend for `yarn start`: dev database, seed data, placed stars, Django on localhost:8000.
Ctrl-C stops the server; the database keeps its data (tests/seed_dev.py and admin edits persist).

    python tests/dev.py
"""

import sys

import seed_dev
from dockerctl import DEV_PROJECT, compose


def main():
    if seed_dev.main() != 0:
        return 1
    compose(DEV_PROJECT, 'run', '--rm', '--no-deps', '--env', 'DB_HOST=devdb', '--entrypoint', 'python',
            '--workdir', '/repo/backend', 'backend', 'manage.py', 'place_stars')
    try:
        return compose(DEV_PROJECT, '--profile', 'dev', 'up', '--build', 'devserver', check=False)
    except KeyboardInterrupt:
        return 0
    finally:
        compose(DEV_PROJECT, '--profile', 'dev', 'stop', 'devserver', check=False)


if __name__ == '__main__':
    sys.exit(main())
