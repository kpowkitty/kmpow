# My Website

Welcome to the source code of my website! This project is a full-stack web application built with modern web technologies.

## Technologies Used

- **Backend:** Django (Python)  
- **Databases:** SQLite, PostgreSQL  
- **Frontend:** React, JavaScript, HTML, CSS  
- **Package Management & Build Tools:** Yarn, Node.js, Vite  
- **Data Format:** JSON
- **Hosting / Deployment:** FreeBSD server with Nginx  

## Features

- Full-stack web application with React frontend and Django backend  
- Supports multiple databases (SQLite for development, PostgreSQL for production)  
- RESTful API endpoints for seamless frontend-backend communication  
- Responsive design with modern CSS styling  
- Dynamic forms and interactive components powered by React
- Production-ready deployment on FreeBSD with Nginx  

## Testing

Everything runs in Docker; you only need Docker and Python 3 on the host.

```sh
python3 tests/run.py --list            # available configs (defined in tests/config.py)
python3 tests/run.py ci                # what pull requests run
python3 tests/run.py lint              # ESLint; `build` runs the production build (both are in `ci`)
python3 tests/run.py backend -- -k blog   # extra args go to pytest/vitest/eslint (single-suite configs)
python3 tests/run.py update-snapshots  # after changing seed data or serializers; commit tests/seed/api/
python3 tests/seed_dev.py [component]  # load seed data into a persistent local dev Postgres
python3 tests/dev.py                   # local backend for `yarn start`: dev Postgres + seed + Django on :8000
```

- `tests/seed/data/` is the single source of seed data (edge cases included). Backend tests load it
  into Postgres; frontend tests mock `fetch` with `tests/seed/api/`, which are snapshots of the real API
  serving that data.
- Add a test combination by adding an entry to `CONFIGS` in `tests/config.py`.
- Backend results print grouped by file as `name : PASS`; add `-- -v` for pytest's default output.
- Use `yarn add` for frontend dependencies, never `npm install`. The repo pins Yarn 4 (`.yarn/releases`,
  `.yarnrc.yml`), so any installed `yarn` runs that version. The test image installs with `--immutable` and
  fails if `yarn.lock` is out of date.

## Deploy

`DEPLOY_HOST=kmpow ./deploy.sh` (needs a `kmpow` Host in `~/.ssh/config`) runs `ci`, builds, and uploads
`release-<commit>/` (`build/`, `backend/`) to `~/deploy/` on the server, checksum-verified. Install it as root
on the host. Layout in the `webserv` jail: the release at `/home/kmpow.com/kmpow`, the venv at
`/home/kmpow.com/venv`, and `.env` at `/home/kmpow.com/.env` (outside releases; `load_dotenv` finds it by
walking up from `settings.py`).

```sh
J=/usr/local/jails/containers/webserv; A=/home/kmpow.com; S=/home/<you>/deploy/release-<commit>
chown -R root:wheel "$S" && chmod -R a+rX,go-w "$S"            # read-only for the app
mv "$S" "$J$A/kmpow.new"
jexec webserv $A/venv/bin/pip install -r $A/kmpow.new/backend/.requirements.txt
jexec webserv sh -c "cd $A/kmpow.new/backend && ../../venv/bin/python manage.py migrate \
    && ../../venv/bin/python manage.py place_stars && ../../venv/bin/python manage.py collectstatic --noinput"
cd "$J$A" && rm -rf kmpow.prev && mv kmpow kmpow.prev && mv kmpow.new kmpow
service -j webserv <gunicorn service> restart
```

Roll back: `cd "$J$A" && mv kmpow kmpow.bad && mv kmpow.prev kmpow`, then restart gunicorn.

### First deploy of the refresh (one time)

A fresh database with the old content: posts, About, resume and contact messages are copied; star
positions are placed fresh; admin users are recreated. The old database is renamed, not dropped, so
`.env` and `pg_hba.conf` don't change and rolling back is a rename.

1. Back up, and copy the dump off the server:
   `jexec web-db su -m postgres -c "pg_dump -Fc <db> -f /var/db/postgres/pre-refresh.dump"`
2. Stop gunicorn: `service -j webserv <gunicorn service> stop`.
3. Move `.env` out of the old checkout to `$J$A/.env` (`chmod 640`, readable by gunicorn's user only).
4. New venv (the old one keeps its unexplained packages; delete it once the refresh is live):
   `jexec webserv python3.11 -m venv $A/venv`
5. `chown`/`chmod`/`mv` the release to `kmpow.new` and `pip install`, as above.
6. Swap databases:
   `jexec web-db su -m postgres -c "psql -c 'ALTER DATABASE <db> RENAME TO <db>_old' && createdb -O <db user> <db>"`
7. `manage.py migrate` in `kmpow.new/backend` (creates every table and the galaxy).
8. Copy the content:
   `cp "$J$A/kmpow.new/scripts/copy_old_data.sh" /usr/local/jails/containers/web-db/tmp/`
   `jexec web-db su -m postgres -c "sh /tmp/copy_old_data.sh <db>_old <db>"` (prints old → new counts).
9. `manage.py place_stars --reset`, `collectstatic --noinput`, `createsuperuser`.
10. Swap `kmpow` → `kmpow.prev`, `kmpow.new` → `kmpow`; point the gunicorn service at `$A/venv`; start it.

Roll back: stop gunicorn; rename `<db>` → `<db>_failed` and `<db>_old` → `<db>`; swap `kmpow.prev` back; point
the service at the old venv; start it.
