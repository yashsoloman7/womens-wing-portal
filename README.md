# Mahila Sabha — Women's Wing Portal
**Christian Community Church, Sector-6, Bhilai**

Production-ready, zero-dependency (Python 3.10+ standard library + SQLite) web app for Secretary, Area Representatives and Members. Mobile-first PWA, works on Android / iPhone / iPad / desktop. Messaging cost: ₹0 (in-app notifications + voluntary WhatsApp Channel/groups managed manually).

## 1. Files

```
extract.py                       parses data/REPRESENTATIVE.csv (8 reps, 7 areas, 5 visit locations)
server.py                        HTTP server, SQLite schema, auth, RBAC, attendance, audit logs
data/REPRESENTATIVE.csv          source representative register
public/{index.html,style.css,app.js,manifest.webmanifest,sw.js}
test_security.py                 production smoke & security checks (21 checks)
deploy/Caddyfile                 simplest HTTPS reverse proxy (auto TLS)
deploy/nginx.conf                alternative HTTPS reverse proxy (Certbot)
deploy/mahila-sabha.service      systemd unit
deploy/Dockerfile                container build (optional)
```

No demo accounts, shared password, or test data are included. On first start the server creates `data/app.db` and seeds **only** the 8 Area Representatives from the CSV plus the Secretary; each account gets a **unique random password + printed recovery code**, written once to `data/first_run_credentials.txt` (chmod 600). Every account must set its own password at first login.

## 2. First deployment (VPS / managed Linux host, ~5 minutes)

```bash
# 1. Upload this folder to /srv/mahila-sabha (or clone it there)
cd /srv/mahila-sabha

# 2. Point your church domain's A record at the server IP, then install Caddy:
sudo apt update && sudo apt install -y caddy python3

# 3. Replace the domain in deploy/Caddyfile and install it
sudo sed -i 's/womenswing.yourchurch.org/your.real.domain/' deploy/Caddyfile
sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy

# 4. Install the systemd service, set the Secretary's real mobile number
sudo sed -i 's/REPLACE_WITH_10_DIGIT_MOBILE/9000000000/' deploy/mahila-sabha.service
sudo cp deploy/mahila-sabha.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now mahila-sabha

# 5. Check status and collect first-run credentials
systemctl status mahila-sabha --no-pager
sudo cat /srv/mahila-sabha/data/first_run_credentials.txt
```

Open `https://your.real.domain` and sign in with the Secretary's credentials. Distribute each Representative's credentials **privately** (in person or direct message). **Delete `data/first_run_credentials.txt` after distribution.** Keep `data/app.db` backed up (`sqlite3 data/app.db ".backup backup.db"` daily; encrypt the backup).

> If the Secretary's number already belongs to one of the 8 CSV rows, set `SECRETARY_PHONE` to that number — that row will be used as Secretary (the duplicate Representative account is skipped).

### Docker alternative
```bash
docker build -f deploy/Dockerfile -t mahila-sabha .
docker run -d --name mahila-sabha --restart unless-stopped \
  -p 127.0.0.1:8000:8000 \
  -v /srv/mahila-data:/app/var \
  -e SECRETARY_PHONE=9000000000 \
  -e SECRETARY_NAME="Secretary of Women's Wing" \
  mahila-sabha
# Then proxy 127.0.0.1:8000 with Caddy/nginx.
```

## 3. Environment variables

| Variable | Required | Meaning |
|---|---|---|
| `SECRETARY_PHONE` | **Yes** | 10-digit mobile of the Secretary of Women's Wing (used for SEC-001) |
| `SECRETARY_NAME` | no | Display name for SEC-001 (default: `Secretary of Women's Wing`) |
| `PRODUCTION` | recommended | `1` → hides local test chips, sets Secure cookie + HSTS |
| `SECURE_COOKIES` | auto | `1` when `PRODUCTION=1`; disable only on plain HTTP LAN testing |
| `DB_PATH` | no | SQLite file path (default `data/app.db`) |
| `HOST` / `PORT` | no | Bind address / port (default `127.0.0.1:8000`) |
| `LOCK_DAYS` | no | Attendance edit-lock window, default `7` days |

## 4. Verification

```bash
python3 -m py_compile server.py extract.py test_security.py
node --check public/app.js
# With the service running and first_run_credentials.txt present:
python3 test_security.py        # 11/11 checks
curl -I https://your.real.domain/
```

## 5. Roles & controls

- **Secretary (Admin):** church-wide Meetings & Visitation, announcements, **Data Manager (add/edit/remove all data with the special password)**, reports, security/audit panel, can unlock attendance with a logged reason.
- **Area Representatives / Moderators:** create meetings & visitations for their own area(s), **only** role that fills attendance (7-day lock + countersign, no partiality), assisted password recovery.
- **Members:** read own area news, personal attendance, directory, notifications, password change. Attendance writes are blocked server-side.
- **Auth:** mobile + password (or `member_code` on shared family numbers), scrypt salted hashes, SHA-256 hashed session tokens, 12h expiry, 8-attempt / 5-min lockout, HttpOnly/SameSite/Secure cookie, Origin check, strict CSP. Free TOTP 2FA available for Secretary in Security tab.
- **Notifications:** in-app bell/inbox + "Recent sign-in" banner + login history; free WhatsApp Channel/groups managed manually (consent only, no personal data in groups).
- **Languages:** English / हिंदी toggle (top bar after login, and on the login screen). The choice is remembered per device; Hindi includes Devanagari-friendly fonts and Hindi dates (`hi-IN`). Server error messages are translated in the app.

## 6. Data Manager & the special password (Secretary)

Open **Data Manager** (🗃️ in the sidebar) as Secretary:

- **Special password** — set it once in the card at the top (stored only as a scrypt hash in the DB). It must be typed into the field at the top of the page to enable **add / edit / remove** of people, areas, activities (with their attendance registers) and announcements. It stays active for the current session, and every attempt (success or failure) is written to the audit log.
- **People** — add Members or Area Representatives, edit name/mobile/area, remove (their attendance, sessions and notifications are removed with them; the audit trail keeps the history).
- **Areas** — add new areas, remove empty ones. Used areas are protected (409).
- **Activities / Announcements** — remove any entry; removing an activity also removes its attendance register.

All data changes are **live at runtime**: the server reads SQLite on every request, so every member sees updates on their next refresh — no restart, no redeploy. One-time passwords for newly added people are appended to `data/first_run_credentials.txt` for private handover.

## 7. Database structure (one simple SQLite file)

No separate database server is needed — the whole DB is `data/app.db`, which also means **no extra DB hosting cost**. Backup = copy one file.

```
areas            id, name
users            id, member_code, name, phone(unique), role, area_id, dob, password_hash, recovery_hash, must_change, status
user_areas       user_id, area_id                     <- a representative can cover several areas
activities       id, kind, title, date_start, venue, audience, area_id, locked_at, created_by
attendance       activity_id, member_id, status, reason, marked_by, marked_at, submitted_at, countersigned_by
announcements    id, title, body, audience, area_id, created_by
notifications    id, user_id, title, body, link, read_at
login_events     id, user_id, ip, ua, result
audit_logs       id, actor_id, action, target, detail
settings         key, value                           <- special-password hash (scrypt)
```

Daily backup (cron): `sqlite3 /srv/mahila-sabha/data/app.db ".backup /backups/app-$(date +\%F).db"` and keep the copies encrypted.

## 8. Typical annual cost (church-owned domain + paid hosting)

Managed VPS with Caddy/auto-TLS: ~₹11k–₹24k/yr; domain ~₹1k/yr; **database ₹0 (SQLite file is included in hosting — no separate DB service to pay for)**; messaging ₹0. See `Womens_Wing_Dashboard_Build_Plan.md` in the project workspace for the full build plan and security design.
