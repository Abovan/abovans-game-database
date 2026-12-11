# Abovan's Game Database

A self-hosted web app that catalogs a household's whole video game collection
(PC stores, every PlayStation, Dreamcast, original Xbox, Switch, mobile and
more) and tells anyone in the house exactly how to play each game.

It runs in Docker on one Windows PC and is reached only from the home network,
over HTTPS.

> **Status:** early prototype. Right now it shows a placeholder page. Features
> arrive one step at a time.

---

## What you need

- Windows 11 (Pro or Home)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) using the
  **WSL 2** backend (the default)
- [Git for Windows](https://git-scm.com/download/win)

A few words you'll see below:

| Word | What it means |
| --- | --- |
| **Image** | A packaged copy of the app, built from the `Dockerfile`. |
| **Container** | A running copy of an image. This app runs two: `app` and `caddy`. |
| **Compose** | Starts and stops both containers together, as described in `compose.yaml`. |
| **Volume** | A storage space Docker looks after. It survives when containers are stopped or rebuilt. |
| **Caddy** | A small web server in front of the app that handles HTTPS. |

---

## First-time setup

Do these once. Use **PowerShell** for the commands (Start menu, type
"PowerShell").

### 1. Limit how much of the PC Docker can use

Docker Desktop on WSL 2 takes its limits from a file named `.wslconfig` in
your user folder.

1. Open Notepad and paste:

   ```ini
   [wsl2]
   memory=4GB
   processors=4
   ```

2. Save it as `C:\Users\<you>\.wslconfig`. In the Save dialog, set
   "Save as type" to **All files** so Notepad doesn't add `.txt`.
3. Quit Docker Desktop. In PowerShell, run `wsl --shutdown`. Start Docker
   Desktop again.

### 2. Get the code

```powershell
cd $HOME
git clone https://github.com/Abovan/abovans-game-database.git
cd abovans-game-database
```

### 3. Create your settings file

```powershell
Copy-Item .env.example .env
notepad .env
```

For now you only need `APP_URL`. Set it to the address you'll use, for
example `https://my-pc:8443` (see step 6 for your PC's name). The other values
are needed in later steps. `.env` holds secrets and is never uploaded to
GitHub.

### 4. Start it

```powershell
docker compose up -d --build
```

- `up` starts the containers, `-d` runs them in the background, and
  `--build` builds the app image first.
- The first build takes a few minutes. Later starts take seconds.

Check that both containers are running:

```powershell
docker compose ps
```

You should see `app` (healthy) and `caddy` (running).

### 5. Open it on this PC

Go to **https://localhost:8443**. Your browser will warn that the connection
isn't private. That's expected until you do step 8. You can click
**Advanced → Continue** for now.

### 6. Find your PC's name and address

Other devices reach the app by your PC's name or IP address.

```powershell
hostname
ipconfig
```

- `hostname` prints the PC's name, for example `MY-PC`. Try
  `https://my-pc:8443` from another device.
- If a phone or tablet can't find the name, use the **IPv4 Address** from
  `ipconfig` (something like `192.168.1.50`): `https://192.168.1.50:8443`.
  Ask your router to always give this PC the same address ("DHCP
  reservation") so the link keeps working.

### 7. Let other devices in through Windows Firewall

Only port 8443, and only on your home ("Private") network.

1. Make sure your home network is marked Private: **Settings → Network &
   internet → Wi-Fi** (or **Ethernet**) → your network → **Network profile
   type: Private network**.
2. Open PowerShell **as administrator** (right-click → Run as administrator)
   and run:

   ```powershell
   New-NetFirewallRule -DisplayName "Game Database (HTTPS 8443)" `
     -Direction Inbound -Protocol TCP -LocalPort 8443 `
     -Action Allow -Profile Private
   ```

To remove it later: `Remove-NetFirewallRule -DisplayName "Game Database (HTTPS 8443)"`.

### 8. Trust Caddy's certificate (removes the browser warning)

Caddy makes its own private certificate authority the first time it starts.
Each device needs to trust it once.

**Copy the certificate out of Docker** (in the project folder):

```powershell
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```

This creates `caddy-root.crt`. It's ignored by Git, so it never gets uploaded.

**Windows**

1. Double-click `caddy-root.crt` → **Install Certificate…**
2. Choose **Local Machine** → Next (allow the admin prompt).
3. Choose **Place all certificates in the following store** → **Browse…** →
   **Trusted Root Certification Authorities** → OK → Next → Finish.
4. Close and reopen your browser.

(Firefox keeps its own list. In Firefox, open `about:config` and set
`security.enterprise_roots.enabled` to `true`.)

**iPhone and iPad**

1. Get the file onto the device: email it to yourself, or save it to
   OneDrive or iCloud Drive and open it in the **Files** app.
2. Tap the file. You'll see "Profile Downloaded".
3. Open **Settings → General → VPN & Device Management**, tap the **Caddy
   Local Authority** profile, then **Install**.
4. Open **Settings → General → About → Certificate Trust Settings** and turn
   on **Caddy Local Authority**.
5. Open Safari and go to `https://<your-pc-name>:8443`.

Caddy keeps this certificate in the `caddy-data` volume, so you only do this
once, unless you delete that volume.

---

## Everyday use

| To… | Do this |
| --- | --- |
| Stop everything before streaming | Quit Docker Desktop (system tray icon → **Quit Docker Desktop**). |
| Start again afterwards | Start Docker Desktop. The app starts by itself after a few seconds. |
| See if it's running | `docker compose ps` |
| See what it's doing | `docker compose logs -f app` (press Ctrl+C to stop watching) |
| Restart it | `docker compose restart` |
| Get the newest version | `git pull`, then `docker compose up -d --build` |

The containers use `restart: unless-stopped`, so they come back whenever
Docker Desktop starts. The one exception: if you ran `docker compose stop` or
`docker compose down` yourself, they stay off until you run
`docker compose up -d`.

> ⚠️ **Never add `-v` to `docker compose down`** unless you want to erase
> everything. `-v` deletes the volumes, which means the game database and
> Caddy's certificate.

---

## Where things are stored

| What | Where | Uploaded to GitHub? |
| --- | --- | --- |
| Game database (SQLite) | Docker volume `gamedb-data` | Never |
| Cover art and screenshots | `images/` folder next to this file | Never |
| Printed binder PDFs | `prints/` folder | Never |
| Backups (coming later) | `BACKUP_DIR` from `.env` (default `backups/`) | Never |
| HTTPS certificate | Docker volume `caddy-data` | Never |
| Settings and secrets | `.env` | Never |

To send backups to OneDrive later, set this in `.env`:

```ini
BACKUP_DIR=C:/Users/<you>/OneDrive/GameDB-Backups
```

Use forward slashes `/` in this path.

---

## Troubleshooting

- **"port is already allocated"**: something else is using 8443. Find it with
  `netstat -ano | findstr :8443`.
- **Browser still warns about the certificate**: redo step 8, then fully close
  and reopen the browser. On iPhone, check that both switches in step 8 are on.
- **Another device can't connect**: check the firewall rule (step 7), that
  the network is Private, and try the IP address in place of the name.
- **Something looks broken**: `docker compose logs app` and
  `docker compose logs caddy` show what went wrong.

---

## For developers

Needs Node.js 26 (see `.nvmrc`).

```bash
npm ci            # install packages
npm run dev       # dev server at http://localhost:3000
npm run lint      # ESLint
npm run typecheck # TypeScript
npm test          # Vitest unit tests
npm run build     # production build
```

GitHub Actions runs lint, type check and tests on every pull request, and
also builds the Docker image and checks that the page loads over HTTPS on
port 8443. Dependabot opens weekly update pull requests for npm packages,
Docker images and Actions.

See `CLAUDE.md` for project decisions and conventions.

## License

MIT. See `LICENSE`.
