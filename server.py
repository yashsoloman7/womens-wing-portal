"""Christian Community Church, Sector-6, Bhilai — Mahila Sabha dashboard.
Production build (stdlib only). Run behind Caddy/Nginx: PRODUCTION=1 python3 server.py
"""
import hashlib, hmac, json, os, re, secrets, sqlite3, sys, time
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse
import extract

ROOT = Path(__file__).parent
PUBLIC = ROOT / "public"
DB = Path(os.environ.get("DB_PATH", ROOT / "data" / "app.db"))
DB.parent.mkdir(parents=True, exist_ok=True)
STATIC = {"": "index.html", "index.html": "index.html", "style.css": "style.css",
          "app.js": "app.js", "manifest.webmanifest": "manifest.webmanifest", "sw.js": "sw.js"}
PRODUCTION = os.environ.get("PRODUCTION", "0") == "1"
SECURE_COOKIES = os.environ.get("SECURE_COOKIES", "1" if PRODUCTION else "0") == "1"
SECRETARY_PHONE = re.sub(r"\D", "", os.environ.get("SECRETARY_PHONE", ""))[-10:]
SECRETARY_NAME = os.environ.get("SECRETARY_NAME", "Secretary of Women's Wing")
LOCK_DAYS = int(os.environ.get("LOCK_DAYS", "7"))
CRED_FILE = DB.parent / "first_run_credentials.txt"
if len(SECRETARY_PHONE) != 10:
    raise SystemExit("Set SECRETARY_PHONE=<10-digit mobile of Secretary> before starting the server.")


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def conn():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    return c


def hash_pw(pw):
    salt = secrets.token_bytes(16)
    dk = hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return f"scrypt${salt.hex()}${dk.hex()}"


def check_pw(pw, stored):
    try:
        _, salt, digest = stored.split("$")
        dk = hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1, dklen=32)
        return hmac.compare_digest(dk.hex(), digest)
    except (ValueError, AttributeError):
        return False


def tok_hash(t):
    return hashlib.sha256(t.encode()).hexdigest()


def init():
    if DB.exists():
        return
    c = conn()
    c.executescript("""
    CREATE TABLE areas(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
    CREATE TABLE users(id INTEGER PRIMARY KEY, member_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, role TEXT NOT NULL CHECK(role IN('secretary','area_representative','member')),
      area_id INTEGER REFERENCES areas(id), dob TEXT, password_hash TEXT NOT NULL,
      recovery_hash TEXT, must_change INTEGER DEFAULT 1, status TEXT DEFAULT 'active', created_at TEXT);
    CREATE TABLE user_areas(user_id INTEGER REFERENCES users(id), area_id INTEGER REFERENCES areas(id), PRIMARY KEY(user_id,area_id));
    CREATE TABLE sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), ua TEXT, expires_at TEXT, created_at TEXT);
    CREATE TABLE activities(id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN('meeting','visitation','event','other')),
      title TEXT NOT NULL, description TEXT, date_start TEXT NOT NULL, venue TEXT, audience TEXT NOT NULL CHECK(audience IN('all','area')),
      area_id INTEGER REFERENCES areas(id), attendance_required INTEGER DEFAULT 1, status TEXT DEFAULT 'published',
      notes_private TEXT, locked_at TEXT, locked_by INTEGER, created_by INTEGER REFERENCES users(id), created_at TEXT);
    CREATE TABLE attendance(id INTEGER PRIMARY KEY, activity_id INTEGER REFERENCES activities(id), member_id INTEGER REFERENCES users(id),
      status TEXT DEFAULT 'not_marked' CHECK(status IN('not_marked','present','absent','excused')),
      reason TEXT, marked_by INTEGER, marked_at TEXT, submitted_at TEXT, countersigned_by INTEGER,
      UNIQUE(activity_id, member_id));
    CREATE TABLE announcements(id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
      audience TEXT, area_id INTEGER, created_by INTEGER, created_at TEXT);
    CREATE TABLE notifications(id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), title TEXT, body TEXT,
      type TEXT, link TEXT, read_at TEXT, created_at TEXT);
    CREATE TABLE login_events(id INTEGER PRIMARY KEY, user_id INTEGER, ip TEXT, ua TEXT, result TEXT, occurred_at TEXT);
    CREATE TABLE audit_logs(id INTEGER PRIMARY KEY, actor_id INTEGER, action TEXT, target TEXT, detail TEXT, occurred_at TEXT);
    CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX idx_notif ON notifications(user_id, read_at);
    CREATE INDEX idx_att ON attendance(activity_id, member_id);
    CREATE INDEX idx_act ON activities(date_start);
    """)
    seed = extract.parse()
    area_ids = {}
    for a in seed["areas"]:
        c.execute("INSERT INTO areas(name) VALUES(?)", (a,))
        area_ids[a] = c.execute("SELECT last_insert_rowid()").fetchone()[0]

    creds = []
    def add_user(code, name, phone, role, area=None, dob=""):
        pw = secrets.token_urlsafe(9)          # unique, 12 chars, shown only once
        rec = "REC-" + secrets.token_hex(3).upper()
        c.execute("INSERT INTO users(member_code,name,phone,role,area_id,dob,password_hash,recovery_hash,must_change,created_at) "
                  "VALUES(?,?,?,?,?,?,?,?,1,?)",
                  (code, name, phone, role, area_ids.get(area) if area else None, dob,
                   hash_pw(pw), hash_pw(rec), now()))
        uid = c.execute("SELECT last_insert_rowid()").fetchone()[0]
        if area:
            c.execute("INSERT OR IGNORE INTO user_areas VALUES(?,?)", (uid, area_ids[area]))
        creds.append((code, name, phone, pw, rec))
        return uid

    sec = add_user("SEC-001", SECRETARY_NAME, SECRETARY_PHONE, "secretary")
    for r in seed["representatives"]:
        if r["phone"] == SECRETARY_PHONE:
            continue
        add_user(f"REP-{r['sno']:03d}", r["name"].title(), r["phone"],
                 "area_representative", r["area"], r["dob"])

    c.execute("INSERT INTO announcements(title,body,audience,created_by,created_at) VALUES(?,?,?,?,?)",
              ("Welcome to Mahila Sabha Portal",
               "Please check Upcoming Meetings & Visitation regularly. Attendance is recorded by your Area Representative.",
               "all", sec, now()))
    c.commit()
    c.close()
    CRED_FILE.write_text("\n".join(
        f"{code} | {name} | {phone} | password={pw} | recovery={rec}" for code, name, phone, pw, rec in creds) + "\n")
    CRED_FILE.chmod(0o600)
    print(f"First-run credentials written to {CRED_FILE} (chmod 600) — distribute privately, then delete the file.")
    print("FIRST-RUN CREDENTIALS (one-time passwords, shown once):")
    for code, name, phone, pw, rec in creds:
        print(f"  {code} | {name} | {phone} | password={pw} | recovery={rec}")


def eligible(c, aid):
    a = c.execute("SELECT audience, area_id FROM activities WHERE id=?", (aid,)).fetchone()
    if a["audience"] == "all":
        return [r[0] for r in c.execute("SELECT id FROM users WHERE status='active'")]
    return [r[0] for r in c.execute(
        "SELECT id FROM users WHERE status='active' AND (area_id=? OR id IN (SELECT user_id FROM user_areas WHERE area_id=?))",
        (a["area_id"], a["area_id"]))]


def notify(c, uids, title, body, typ, link="#"):
    for u in set(uids):
        c.execute("INSERT INTO notifications(user_id,title,body,type,link,created_at) VALUES(?,?,?,?,?,?)",
                  (u, title, body, typ, link, now()))


def audit(c, actor, action, target, detail=""):
    c.execute("INSERT INTO audit_logs(actor_id,action,target,detail,occurred_at) VALUES(?,?,?,?,?)",
              (actor, action, target, detail, now()))


def get_setting(c, k):
    r = c.execute("SELECT value FROM settings WHERE key=?", (k,)).fetchone()
    return r[0] if r else None


def set_setting(c, k, v):
    c.execute("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (k, v))


def check_admin_pw(c, d):
    """Special password gate for add/remove of data (Secretary only)."""
    h = get_setting(c, "admin_pw_hash")
    if not h:
        return "Set the special password in Data Manager first"
    if not check_pw(str(d.get("admin_pw", "")), h):
        return "Incorrect special password"
    return None


class Handler(BaseHTTPRequestHandler):
    server_version = "MahilaSabha/1.0"

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def out(self, code, data, cookie=None):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
                         "connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def file(self, name, ctype):
        data = (PUBLIC / name).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        if PRODUCTION:
            self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
                         "connect-src 'self'; frame-ancestors 'none'; base-uri 'self'")
        self.end_headers()
        self.wfile.write(data)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 200000:
            raise ValueError("Payload too large")
        try:
            d = json.loads(self.rfile.read(n) or b"{}")
            return d if isinstance(d, dict) else {}
        except json.JSONDecodeError:
            raise ValueError("Invalid JSON")

    def session(self, c):
        auth = self.headers.get("Authorization", "")
        token = auth[7:].strip() if auth.startswith("Bearer ") else ""
        if not token:
            token = self.headers.get("X-WW-Token", "").strip()
        if not token:
            m = re.search(r"(?:^|;\s*)ww_session=([^;]+)", self.headers.get("Cookie", ""))
            token = m.group(1) if m else ""
        if not token:
            return None
        u = c.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id "
                      "WHERE s.token_hash=? AND s.expires_at>? AND u.status='active'",
                      (tok_hash(token), now())).fetchone()
        return u

    def need_auth(self, c, roles=None):
        u = self.session(c)
        if not u:
            self.out(401, {"error": "Please log in"})
            return None
        if roles and u["role"] not in roles:
            self.out(403, {"error": "You do not have permission for this action"})
            return None
        return u

    def check_origin(self):
        origin = self.headers.get("Origin")
        if origin:
            host = self.headers.get("Host", "")
            if urlparse(origin).netloc != host:
                self.out(403, {"error": "Cross-origin request blocked"})
                return False
        return True

    def allowed_areas(self, c, u):
        if u["role"] == "secretary":
            return None
        a = {r[0] for r in c.execute("SELECT area_id FROM user_areas WHERE user_id=?", (u["id"],))}
        if u["area_id"]:
            a.add(u["area_id"])
        return a

    def can_see_activity(self, c, u, a):
        areas = self.allowed_areas(c, u)
        return areas is None or a["audience"] == "all" or a["area_id"] in areas

    def do_GET(self):
        p = urlparse(self.path)
        path, q = p.path, parse_qs(p.query)
        if path.startswith("/api/"):
            self.api_get(path, q)
            return
        name = STATIC.get(path.lstrip("/"))
        if name is None:
            self.out(404, {"error": "Not found"})
        elif name.endswith(".css"):
            self.file(name, "text/css; charset=utf-8")
        elif name.endswith(".js"):
            self.file(name, "application/javascript; charset=utf-8")
        elif name.endswith(".webmanifest"):
            self.file(name, "application/manifest+json; charset=utf-8")
        else:
            self.file(name, "text/html; charset=utf-8")

    def api_get(self, path, q):
        c = conn()
        try:
            if path == "/api/config":
                return self.out(200, {"church": extract.CHURCH,
                                      "areas": [{"id": r[0], "name": r[1]} for r in c.execute("SELECT id,name FROM areas ORDER BY name")],
                                      "visit_locations": extract.VISIT_LOCATIONS,
                                      "local": not PRODUCTION})
            if path == "/api/session":
                u = self.session(c)
                return self.out(200, {"user": {"id": u["id"], "name": u["name"], "role": u["role"],
                                               "phone": u["phone"], "member_code": u["member_code"],
                                               "must_change": bool(u["must_change"])} if u else None})
            u = self.need_auth(c)
            if not u:
                return
            if path == "/api/me":
                return self.out(200, {"id": u["id"], "name": u["name"], "role": u["role"],
                                      "phone": u["phone"], "member_code": u["member_code"],
                                      "area": self.area_name(c, u["area_id"]),
                                      "must_change": bool(u["must_change"])})
            if path == "/api/dashboard":
                areas = self.allowed_areas(c, u)
                acts = [self.act_json(c, a) for a in c.execute(
                    "SELECT * FROM activities WHERE status='published' AND date_start>=? ORDER BY date_start LIMIT 12", (now(),))
                    if self.can_see_activity(c, u, a)]
                notifs = [dict(r) for r in c.execute(
                    "SELECT id,title,body,type,link,read_at,created_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 25", (u["id"],))]
                login = c.execute("SELECT occurred_at,ua,ip FROM login_events WHERE user_id=? AND result='success' ORDER BY id DESC LIMIT 2", (u["id"],)).fetchall()
                stats = {}
                if u["role"] != "member":
                    rows = c.execute("SELECT status, COUNT(*) n FROM attendance GROUP BY status").fetchall()
                    stats = {r["status"]: r["n"] for r in rows}
                return self.out(200, {"activities": acts, "notifications": notifs,
                                      "unread": sum(1 for n in notifs if not n["read_at"]),
                                      "last_login": dict(login[1]) if len(login) > 1 else None,
                                      "stats": stats})
            if path == "/api/activities":
                kind = q.get("kind", [None])[0]
                period = q.get("period", ["upcoming"])[0]
                sql = "SELECT * FROM activities WHERE status='published'"
                params = []
                if kind and kind in ("meeting", "visitation", "event", "other"):
                    sql += " AND kind=?"
                    params.append(kind)
                sql += " AND date_start" + (">=?" if period == "upcoming" else "<?") + " ORDER BY date_start" + (" ASC" if period == "upcoming" else " DESC")
                params.append(now())
                return self.out(200, [self.act_json(c, a) for a in c.execute(sql, params) if self.can_see_activity(c, u, a)])
            m = re.fullmatch(r"/api/activities/(\d+)/attendance", path)
            if m:
                aid = int(m.group(1))
                a = c.execute("SELECT * FROM activities WHERE id=?", (aid,)).fetchone()
                if not a or not self.can_see_activity(c, u, a):
                    return self.out(404, {"error": "Activity not found"})
                allowed = self.allowed_areas(c, u)
                rows = c.execute("SELECT t.*, u.name, u.member_code, u.area_id FROM attendance t "
                                 "JOIN users u ON u.id=t.member_id WHERE t.activity_id=? ORDER BY u.name", (aid,)).fetchall()
                rows = [dict(r) for r in rows if allowed is None or r["area_id"] in allowed]
                return self.out(200, {"activity": self.act_json(c, a), "locked": self.locked(a),
                                      "rows": [{k: v for k, v in r.items() if k != "area_id"} for r in rows],
                                      "countersign_required": True})
            if path == "/api/announcements":
                allowed = self.allowed_areas(c, u)
                rows = [dict(r) for r in c.execute("SELECT * FROM announcements ORDER BY id DESC LIMIT 40")
                        if allowed is None or r["audience"] == "all" or r["area_id"] in allowed]
                return self.out(200, rows)
            if path == "/api/directory":
                allowed = self.allowed_areas(c, u)
                rows = [dict(r) for r in c.execute(
                    "SELECT u.id,u.member_code,u.name,u.phone,u.role,u.dob,u.area_id,a.name area FROM users u "
                    "LEFT JOIN areas a ON a.id=u.area_id WHERE u.status='active' ORDER BY u.name")]
                if u["role"] == "member":
                    rows = [r for r in rows if r["id"] == u["id"]]
                elif allowed is not None:
                    rows = [r for r in rows if r["area_id"] in allowed]
                return self.out(200, rows)
            if path == "/api/my-attendance":
                rows = [dict(r) for r in c.execute(
                    "SELECT t.status,t.reason,t.marked_at,a.title,a.kind,a.date_start,a.venue "
                    "FROM attendance t JOIN activities a ON a.id=t.activity_id WHERE t.member_id=? ORDER BY a.date_start DESC", (u["id"],))]
                return self.out(200, rows)
            if path == "/api/reports":
                if u["role"] == "member":
                    return self.out(403, {"error": "Forbidden"})
                allowed = self.allowed_areas(c, u)
                rows = []
                for a in c.execute("SELECT * FROM activities ORDER BY date_start DESC LIMIT 60"):
                    if not self.can_see_activity(c, u, a):
                        continue
                    q2 = "SELECT t.status, COUNT(*) n FROM attendance t JOIN users u ON u.id=t.member_id WHERE t.activity_id=?"
                    prm = [a["id"]]
                    if allowed is not None:
                        q2 += " AND u.area_id IN (" + ",".join("?" * len(allowed)) + ")"
                        prm += list(allowed)
                    counts = {r["status"]: r["n"] for r in c.execute(q2 + " GROUP BY t.status", prm)}
                    rows.append({**self.act_json(c, a), "counts": counts, "locked": self.locked(a)})
                return self.out(200, rows)
            if path == "/api/data":
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                users = [dict(r) for r in c.execute(
                    "SELECT u.id,u.member_code,u.name,u.phone,u.role,u.dob,u.status,u.area_id,a.name area FROM users u "
                    "LEFT JOIN areas a ON a.id=u.area_id ORDER BY u.role,u.name")]
                areas = [dict(r) for r in c.execute(
                    "SELECT a.id,a.name,(SELECT COUNT(*) FROM users x WHERE x.area_id=a.id AND x.status='active') n "
                    "FROM areas a ORDER BY a.name")]
                acts = [dict(r) for r in c.execute(
                    "SELECT id,kind,title,date_start,audience,area_id FROM activities ORDER BY date_start DESC LIMIT 80")]
                anns = [dict(r) for r in c.execute("SELECT id,title,created_at FROM announcements ORDER BY id DESC LIMIT 60")]
                return self.out(200, {"admin_set": bool(get_setting(c, "admin_pw_hash")),
                                      "users": users, "areas": areas, "activities": acts, "announcements": anns})
            if path == "/api/security":
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                return self.out(200, {
                    "logins": [dict(r) for r in c.execute("SELECT l.occurred_at,l.ip,l.ua,l.result,u.name,u.phone FROM login_events l LEFT JOIN users u ON u.id=l.user_id ORDER BY l.id DESC LIMIT 60")],
                    "audit": [dict(r) for r in c.execute("SELECT a.occurred_at,a.action,a.target,a.detail,u.name FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.id DESC LIMIT 80")]})
            return self.out(404, {"error": "Not found"})
        finally:
            c.close()

    def area_name(self, c, aid):
        r = c.execute("SELECT name FROM areas WHERE id=?", (aid,)).fetchone() if aid else None
        return r[0] if r else "Church-wide"

    def act_json(self, c, a):
        return {"id": a["id"], "kind": a["kind"], "title": a["title"], "description": a["description"],
                "date_start": a["date_start"], "venue": a["venue"], "audience": a["audience"],
                "area": self.area_name(c, a["area_id"]), "locked": self.locked(a)}

    def locked(self, a):
        if a["locked_at"]:
            return True
        try:
            return datetime.now(timezone.utc) > datetime.fromisoformat(a["date_start"]) + timedelta(days=LOCK_DAYS)
        except (ValueError, TypeError):
            return False

    def do_POST(self):
        if not self.check_origin():
            return
        c = conn()
        try:
            d = self.body()
            path = urlparse(self.path).path
            if path == "/api/login":
                return self.login(c, d)
            u = self.need_auth(c)
            if not u:
                return
            if path == "/api/logout":
                auth = self.headers.get("Authorization", "")
                tok = auth[7:].strip() if auth.startswith("Bearer ") else ""
                if not tok:
                    m = re.search(r"(?:^|;\s*)ww_session=([^;]+)", self.headers.get("Cookie", ""))
                    tok = m.group(1) if m else ""
                if tok:
                    c.execute("DELETE FROM sessions WHERE token_hash=?", (tok_hash(tok),))
                c.commit()
                return self.out(200, {"ok": True}, "ww_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax")
            if path == "/api/change-password":
                old, new = d.get("old", ""), d.get("new", "")
                if not check_pw(old, u["password_hash"]) or len(new) < 10:
                    return self.out(400, {"error": "Current password wrong or new password under 10 characters"})
                c.execute("UPDATE users SET password_hash=?, must_change=0 WHERE id=?", (hash_pw(new), u["id"]))
                audit(c, u["id"], "password_change", f"user:{u['id']}")
                c.commit()
                return self.out(200, {"ok": True})
            if path == "/api/notifications/read":
                c.execute("UPDATE notifications SET read_at=? WHERE user_id=? AND read_at IS NULL", (now(), u["id"]))
                c.commit()
                return self.out(200, {"ok": True})
            if path == "/api/activities":
                if u["role"] == "member":
                    return self.out(403, {"error": "Only Secretary and Area Representatives can post"})
                kind, title = d.get("kind", ""), str(d.get("title", "")).strip()
                when, venue = str(d.get("date_start", "")).strip(), str(d.get("venue", "")).strip()
                audience = str(d.get("audience", "area"))
                area_id = d.get("area_id")
                if kind not in ("meeting", "visitation", "event", "other") or not title or not when or not venue:
                    return self.out(400, {"error": "Kind, title, date/time and venue are required"})
                try:
                    datetime.fromisoformat(when)
                except ValueError:
                    return self.out(400, {"error": "Invalid date"})
                allowed = self.allowed_areas(c, u)
                if audience not in ("all", "area"):
                    return self.out(400, {"error": "Invalid audience"})
                if u["role"] == "area_representative" and audience == "all":
                    return self.out(403, {"error": "Area Representatives may post only to their area(s)"})
                if audience == "area":
                    try:
                        area_id = int(area_id)
                    except (TypeError, ValueError):
                        return self.out(400, {"error": "Select an area"})
                    if allowed is not None and area_id not in allowed:
                        return self.out(403, {"error": "Area outside your assignment"})
                else:
                    area_id = None
                c.execute("INSERT INTO activities(kind,title,description,date_start,venue,audience,area_id,notes_private,created_by,created_at) "
                          "VALUES(?,?,?,?,?,?,?,?,?,?)",
                          (kind, title[:160], str(d.get("description", ""))[:2000], when, venue[:160],
                           audience, area_id, str(d.get("notes_private", ""))[:2000], u["id"], now()))
                aid = c.execute("SELECT last_insert_rowid()").fetchone()[0]
                uids = eligible(c, aid)
                for uid in uids:
                    c.execute("INSERT OR IGNORE INTO attendance(activity_id,member_id) VALUES(?,?)", (aid, uid))
                notify(c, uids, f"New {kind}", f"{title} — {venue}", "activity", f"#meetings/{aid}")
                audit(c, u["id"], "activity_create", f"activity:{aid}", f"{kind} {title}")
                c.commit()
                return self.out(201, {"id": aid, "roll_size": len(uids)})
            if path == "/api/announcements":
                if u["role"] == "member":
                    return self.out(403, {"error": "Forbidden"})
                audience, title, body = d.get("audience", "area"), str(d.get("title", "")).strip(), str(d.get("body", "")).strip()
                area_id = d.get("area_id")
                allowed = self.allowed_areas(c, u)
                if not title or not body:
                    return self.out(400, {"error": "Title and body required"})
                if u["role"] == "area_representative" and audience == "all":
                    return self.out(403, {"error": "Church-wide announcements require the Secretary"})
                if audience == "area":
                    try:
                        area_id = int(area_id)
                    except (TypeError, ValueError):
                        return self.out(400, {"error": "Select an area"})
                    if allowed is not None and area_id not in allowed:
                        return self.out(403, {"error": "Area outside your assignment"})
                else:
                    area_id = None
                c.execute("INSERT INTO announcements(title,body,audience,area_id,created_by,created_at) VALUES(?,?,?,?,?,?)",
                          (title[:160], body[:2000], audience, area_id, u["id"], now()))
                aid = c.execute("SELECT last_insert_rowid()").fetchone()[0]
                notify(c, [r[0] for r in c.execute(
                    "SELECT id FROM users WHERE status='active' AND (?='all' OR area_id=? OR id IN (SELECT user_id FROM user_areas WHERE area_id=?))",
                    (audience, area_id, area_id))], title, body[:180], "announcement", "#notifications")
                audit(c, u["id"], "announcement_create", f"announcement:{aid}")
                c.commit()
                return self.out(201, {"id": aid})
            if path == "/api/admin/password":
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                pw = str(d.get("password", ""))
                if len(pw) < 8:
                    return self.out(400, {"error": "Special password must be at least 8 characters"})
                set_setting(c, "admin_pw_hash", hash_pw(pw))
                audit(c, u["id"], "admin_password_set", "settings")
                c.commit()
                return self.out(200, {"ok": True})
            if path == "/api/admin/user":
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    audit(c, u["id"], "admin_denied", "user_add", e)
                    c.commit()
                    return self.out(403, {"error": e})
                name, phone = str(d.get("name", "")).strip(), re.sub(r"\D", "", str(d.get("phone", "")))[-10:]
                role = d.get("role", "member")
                if not name or len(phone) != 10:
                    return self.out(400, {"error": "Name and 10-digit mobile required"})
                if role not in ("member", "area_representative"):
                    return self.out(400, {"error": "Invalid role"})
                area_id = d.get("area_id") or None
                if role == "area_representative" and not area_id:
                    return self.out(400, {"error": "Select an area"})
                pw, rec = secrets.token_urlsafe(9), "REC-" + secrets.token_hex(3).upper()
                code = ("REP" if role == "area_representative" else "MEM") + "-" + secrets.token_hex(2).upper()
                try:
                    c.execute("INSERT INTO users(member_code,name,phone,role,area_id,password_hash,recovery_hash,must_change,created_at) "
                              "VALUES(?,?,?,?,?,?,?,1,?)",
                              (code, name[:120], phone, role, area_id, hash_pw(pw), hash_pw(rec), now()))
                except sqlite3.IntegrityError:
                    return self.out(409, {"error": "This mobile number is already registered"})
                uid = c.execute("SELECT last_insert_rowid()").fetchone()[0]
                if area_id:
                    c.execute("INSERT OR IGNORE INTO user_areas VALUES(?,?)", (uid, area_id))
                audit(c, u["id"], "user_create", f"user:{uid}", name)
                c.commit()
                with CRED_FILE.open("a") as f:
                    f.write(f"{code} | {name} | {phone} | password={pw} | recovery={rec}\n")
                return self.out(201, {"id": uid, "member_code": code})
            m = re.fullmatch(r"/api/admin/user/(\d+)/edit", path)
            if m:
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    return self.out(403, {"error": e})
                uid = int(m.group(1))
                t2 = c.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
                if not t2:
                    return self.out(404, {"error": "Not found"})
                name = str(d.get("name", "")).strip() or t2["name"]
                phone = re.sub(r"\D", "", str(d.get("phone", ""))) or t2["phone"]
                if len(phone) != 10:
                    return self.out(400, {"error": "Name and 10-digit mobile required"})
                area_id = d.get("area_id") or t2["area_id"]
                try:
                    c.execute("UPDATE users SET name=?,phone=?,area_id=? WHERE id=?", (name[:120], phone, area_id, uid))
                    if area_id:
                        c.execute("INSERT OR IGNORE INTO user_areas VALUES(?,?)", (uid, area_id))
                except sqlite3.IntegrityError:
                    return self.out(409, {"error": "This mobile number is already registered"})
                audit(c, u["id"], "user_edit", f"user:{uid}", name)
                c.commit()
                return self.out(200, {"ok": True})
            m = re.fullmatch(r"/api/admin/user/(\d+)/remove", path)
            if m:
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    audit(c, u["id"], "admin_denied", f"user:{m.group(1)}", e)
                    c.commit()
                    return self.out(403, {"error": e})
                uid = int(m.group(1))
                t2 = c.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
                if not t2:
                    return self.out(404, {"error": "Not found"})
                if uid == u["id"]:
                    return self.out(400, {"error": "You cannot remove your own account"})
                for tbl, col in (("attendance", "member_id"), ("notifications", "user_id"),
                                 ("login_events", "user_id"), ("sessions", "user_id"), ("user_areas", "user_id")):
                    c.execute(f"DELETE FROM {tbl} WHERE {col}=?", (uid,))
                c.execute("DELETE FROM users WHERE id=?", (uid,))
                audit(c, u["id"], "user_remove", f"user:{uid}", t2["name"])
                c.commit()
                return self.out(200, {"ok": True})
            if path == "/api/admin/area":
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    return self.out(403, {"error": e})
                name = " ".join(str(d.get("name", "")).split())[:80]
                if not name:
                    return self.out(400, {"error": "Area name required"})
                try:
                    c.execute("INSERT INTO areas(name) VALUES(?)", (name,))
                except sqlite3.IntegrityError:
                    return self.out(409, {"error": "This area already exists"})
                aid2 = c.execute("SELECT last_insert_rowid()").fetchone()[0]
                audit(c, u["id"], "area_create", f"area:{aid2}", name)
                c.commit()
                return self.out(201, {"id": aid2})
            m = re.fullmatch(r"/api/admin/area/(\d+)/remove", path)
            if m:
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    return self.out(403, {"error": e})
                aid2 = int(m.group(1))
                used = any(c.execute(f"SELECT COUNT(*) FROM {tbl} WHERE {col}=?", (aid2,)).fetchone()[0]
                           for tbl, col in (("users", "area_id"), ("user_areas", "area_id"), ("activities", "area_id")))
                if used:
                    return self.out(409, {"error": "Area is in use — move/remove its members, reps and activities first"})
                c.execute("DELETE FROM areas WHERE id=?", (aid2,))
                audit(c, u["id"], "area_remove", f"area:{aid2}")
                c.commit()
                return self.out(200, {"ok": True})
            m = re.fullmatch(r"/api/admin/activity/(\d+)/remove", path)
            if m:
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    return self.out(403, {"error": e})
                aid2 = int(m.group(1))
                a2 = c.execute("SELECT * FROM activities WHERE id=?", (aid2,)).fetchone()
                if not a2:
                    return self.out(404, {"error": "Activity not found"})
                c.execute("DELETE FROM attendance WHERE activity_id=?", (aid2,))
                c.execute("DELETE FROM activities WHERE id=?", (aid2,))
                audit(c, u["id"], "activity_remove", f"activity:{aid2}", a2["title"])
                c.commit()
                return self.out(200, {"ok": True})
            m = re.fullmatch(r"/api/admin/announcement/(\d+)/remove", path)
            if m:
                if u["role"] != "secretary":
                    return self.out(403, {"error": "Forbidden"})
                e = check_admin_pw(c, d)
                if e:
                    return self.out(403, {"error": e})
                aid2 = int(m.group(1))
                if not c.execute("SELECT id FROM announcements WHERE id=?", (aid2,)).fetchone():
                    return self.out(404, {"error": "Not found"})
                c.execute("DELETE FROM announcements WHERE id=?", (aid2,))
                audit(c, u["id"], "announcement_remove", f"announcement:{aid2}")
                c.commit()
                return self.out(200, {"ok": True})
            m = re.fullmatch(r"/api/activities/(\d+)/attendance", path)
            if m:
                if u["role"] == "member":
                    return self.out(403, {"error": "Members cannot fill attendance"})
                aid = int(m.group(1))
                a = c.execute("SELECT * FROM activities WHERE id=?", (aid,)).fetchone()
                if not a or not self.can_see_activity(c, u, a):
                    return self.out(404, {"error": "Activity not found"})
                if self.locked(a):
                    return self.out(409, {"error": "Register is locked. Ask the Secretary to unlock."})
                marks = d.get("marks", [])
                if not isinstance(marks, list) or not marks or len(marks) > 600:
                    return self.out(400, {"error": "Invalid marks"})
                allowed = self.allowed_areas(c, u)
                valid = {r[0] for r in c.execute("SELECT member_id FROM attendance WHERE activity_id=?", (aid,))}
                if allowed is not None:
                    valid &= {r[0] for r in c.execute("SELECT id FROM users WHERE area_id IN (" +
                              ",".join("?" * len(allowed)) + ")", list(allowed))}
                for mk in marks:
                    mid, st = mk.get("member_id"), mk.get("status")
                    if mid not in valid or st not in ("present", "absent", "excused"):
                        return self.out(403, {"error": "Invalid member or status outside your scope"})
                    reason = str(mk.get("reason", "")).strip()[:200]
                    if st == "excused" and not reason:
                        return self.out(400, {"error": "Reason required for excused"})
                    old = c.execute("SELECT status FROM attendance WHERE activity_id=? AND member_id=?", (aid, mid)).fetchone()[0]
                    c.execute("UPDATE attendance SET status=?,reason=?,marked_by=?,marked_at=?,submitted_at=? WHERE activity_id=? AND member_id=?",
                              (st, reason if st == "excused" else None, u["id"], now(), now() if d.get("submit") else None, aid, mid))
                    if old != st:
                        audit(c, u["id"], "attendance_mark", f"activity:{aid}/user:{mid}", f"{old} -> {st}")
                if d.get("submit"):
                    audit(c, u["id"], "attendance_submit", f"activity:{aid}")
                c.commit()
                return self.out(200, {"ok": True, "updated": len(marks)})
            m = re.fullmatch(r"/api/activities/(\d+)/(countersign|unlock)", path)
            if m:
                aid, act = int(m.group(1)), m.group(2)
                a = c.execute("SELECT * FROM activities WHERE id=?", (aid,)).fetchone()
                if not a or not self.can_see_activity(c, u, a):
                    return self.out(404, {"error": "Activity not found"})
                if act == "countersign":
                    if u["role"] == "member" or a["locked_at"]:
                        return self.out(403, {"error": "Not allowed"})
                    marks = c.execute("SELECT DISTINCT marked_by FROM attendance WHERE activity_id=? AND marked_by IS NOT NULL", (aid,)).fetchall()
                    if len(marks) == 1 and marks[0][0] == u["id"]:
                        return self.out(403, {"error": "Second-person countersignature required"})
                    c.execute("UPDATE attendance SET countersigned_by=? WHERE activity_id=?", (u["id"], aid))
                    c.execute("UPDATE activities SET locked_at=? WHERE id=?", (now(), aid))
                    audit(c, u["id"], "attendance_countersign", f"activity:{aid}")
                else:
                    if u["role"] != "secretary" or not str(d.get("reason", "")).strip():
                        return self.out(403, {"error": "Secretary unlock with reason required"})
                    c.execute("UPDATE activities SET locked_at=NULL WHERE id=?", (aid,))
                    audit(c, u["id"], "attendance_unlock", f"activity:{aid}", str(d["reason"])[:200])
                c.commit()
                return self.out(200, {"ok": True})
            return self.out(404, {"error": "Not found"})
        except ValueError as e:
            self.out(400, {"error": str(e)})
        finally:
            c.close()

    def login(self, c, d):
        phone = re.sub(r"\D", "", str(d.get("phone", "")))[-10:]
        pw = str(d.get("password", ""))
        ip = self.headers.get("X-Forwarded-For", self.client_address[0]).split(",")[0].strip()
        ua = self.headers.get("User-Agent", "")[:200]
        key = ip + ":" + phone
        now_ts = time.time()
        fails = getattr(self.server, "fails", {})
        cnt, started = fails.get(key, (0, now_ts))
        if now_ts - started > 300:
            cnt, started = 0, now_ts
        if cnt >= 8:
            c.execute("INSERT INTO login_events(user_id,ip,ua,result,occurred_at) VALUES(NULL,?,?,'blocked',?)", (ip, ua, now()))
            c.commit()
            return self.out(429, {"error": "Too many attempts. Try again in 5 minutes."})
        u = c.execute("SELECT * FROM users WHERE phone=? AND status='active'", (phone,)).fetchone()
        if not u or not check_pw(pw, u["password_hash"]) or len(pw) < 10:
            fails[key] = (cnt + 1, started)
            self.server.fails = fails
            c.execute("INSERT INTO login_events(user_id,ip,ua,result,occurred_at) VALUES(?,?,?,'failed',?)", (u["id"] if u else None, ip, ua, now()))
            c.commit()
            return self.out(401, {"error": "Invalid mobile number or password"})
        fails.pop(key, None)
        self.server.fails = fails
        token = secrets.token_urlsafe(32)
        exp = (datetime.now(timezone.utc) + timedelta(hours=12)).isoformat(timespec="seconds")
        c.execute("INSERT INTO sessions(token_hash,user_id,ua,expires_at,created_at) VALUES(?,?,?,?,?)",
                  (tok_hash(token), u["id"], ua, exp, now()))
        c.execute("INSERT INTO login_events(user_id,ip,ua,result,occurred_at) VALUES(?,?,?,'success',?)", (u["id"], ip, ua, now()))
        notify(c, [u["id"]], "Recent sign-in", f"Signed in from {ua[:70]} at {now()[:16].replace('T',' ')} UTC. Wasn't this you? Change your password.", "login_activity", "#security")
        audit(c, u["id"], "login", f"user:{u['id']}", ip)
        c.commit()
        sec = "; Secure" if SECURE_COOKIES else ""
        cookie = f"ww_session={token}; Max-Age=43200; Path=/; HttpOnly; SameSite=Lax{sec}"
        return self.out(200, {"ok": True, "token": token, "name": u["name"], "role": u["role"],
                              "member_code": u["member_code"], "must_change": bool(u["must_change"])}, cookie)


if __name__ == "__main__":
    init()
    mc = conn()   # light migration for databases created before the settings table existed
    mc.execute("CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    mc.commit()
    mc.close()
    port = int(os.environ.get("PORT") or (sys.argv[1] if len(sys.argv) > 1 else 8000))
    host = os.environ.get("HOST") or (sys.argv[2] if len(sys.argv) > 2 else ("0.0.0.0" if os.environ.get("PORT") else "127.0.0.1"))
    srv = ThreadingHTTPServer((host, port), Handler)
    srv.fails = {}
    print(f"Mahila Sabha dashboard → http://{host}:{port} (production={PRODUCTION})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
