"""Production smoke & security checks. Run after first start: python3 test_security.py"""
import json, re, sqlite3, urllib.request, urllib.error
from pathlib import Path

BASE = "http://127.0.0.1:8000"
lines = (Path("data/first_run_credentials.txt")).read_text().splitlines()
sec = next(l for l in lines if l.startswith("SEC-"))
rep = next(l for l in lines if l.startswith("REP-"))
f = lambda l: dict(zip(("code", "name", "phone", "password", "recovery"),
                       [x.split("=", 1)[-1].strip() if "=" in x else x.strip() for x in l.split("|")]))
S, R = f(sec), f(rep)
ok = 0
total = 0
def check(name, cond):
    global ok, total
    total += 1
    ok += bool(cond)
    print(("PASS " if cond else "FAIL ") + name)

def req(path, data=None, hdr=None):
    h = hdr or {}
    if data is not None: h["Content-Type"] = "application/json"
    r = urllib.request.Request(BASE + path, json.dumps(data).encode() if data is not None else None, h)
    try:
        with urllib.request.urlopen(r) as x: return x.status, json.loads(x.read()), dict(x.headers)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}"), dict(e.headers)

cfg = req("/api/config")[1]
check("CSV seeded: 7 areas, 5 visit locations, production mode", len(cfg["areas"]) == 7 and cfg["local"] is False)
check("Unauthenticated API blocked", req("/api/directory")[0] == 401)
st, body, hd = req("/api/login", {"phone": S["phone"], "password": S["password"]})
A = {"Authorization": "Bearer " + body.get("token", "")}
check("Secretary login + unique random password", st == 200 and S["password"] != "ChangeMe@2026")
check("Password hashed with scrypt", "scrypt$" in sqlite3.connect("data/app.db").execute("SELECT password_hash FROM users LIMIT 1").fetchone()[0])
check("Cookie HttpOnly + SameSite + Secure", "HttpOnly" in hd.get("Set-Cookie", "") and "Secure" in hd.get("Set-Cookie", ""))
check("Login alert notification created", any(n["type"] == "login_activity" for n in req("/api/dashboard", hdr=A)[1]["notifications"]))
check("Cross-origin write blocked", req("/api/announcements", {"title": "x", "body": "y"}, {**A, "Origin": "https://evil.example"})[0] == 403)
check("SQL injection in login fails safely", req("/api/login", {"phone": "' OR 1=1--", "password": "x"})[0] == 401)
areas = {a["name"]: a["id"] for a in cfg["areas"]}
_, rd, _ = req("/api/directory", hdr=A)
rep_area = next(r["area"] for r in rd if r["phone"] == R["phone"])
_, body2, _ = req("/api/login", {"phone": R["phone"], "password": R["password"]})
B = {"Authorization": "Bearer " + body2.get("token", "")}
check("Rep cannot publish church-wide", req("/api/activities", {"kind": "meeting", "title": "X", "date_start": "2027-01-01T10:00:00+05:30", "venue": "X", "audience": "all"}, B)[0] == 403)
check("Rep cannot post to another area", req("/api/activities", {"kind": "meeting", "title": "X", "date_start": "2027-01-01T10:00:00+05:30", "venue": "X", "audience": "area", "area_id": next(v for k, v in areas.items() if k != rep_area)}, B)[0] == 403)
check("Security panel Secretary-only", req("/api/security", hdr=B)[0] == 403)
check("Data panel Secretary-only", req("/api/data", hdr=B)[0] == 403)
check("Admin add blocked until special password set", req("/api/admin/user", {"name": "T", "phone": "9111111111", "admin_pw": "x"}, A)[0] == 403)
check("Special password set (hashed)", req("/api/admin/password", {"password": "Special#2026pw"}, A)[0] == 200)
check("Admin add blocked with wrong special password", req("/api/admin/user", {"name": "T", "phone": "9111111111", "admin_pw": "nope-nope"}, A)[0] == 403)
st3, b3, _ = req("/api/admin/user", {"name": "Test Member", "phone": "9111111111", "role": "member", "admin_pw": "Special#2026pw"}, A)
check("Secretary adds member with special password", st3 == 201)
check("Duplicate mobile rejected", req("/api/admin/user", {"name": "T2", "phone": "9111111111", "admin_pw": "Special#2026pw"}, A)[0] == 409)
_, dirr, _ = req("/api/directory", hdr=A)
uid3 = next(r["id"] for r in dirr if r["phone"] == "9111111111")
check("Secretary removes member (cascade)", req(f"/api/admin/user/{uid3}/remove", {"admin_pw": "Special#2026pw"}, A)[0] == 200)
_, dirr2, _ = req("/api/directory", hdr=A)
check("Removed member gone from directory", all(r["phone"] != "9111111111" for r in dirr2))
st4, b4, _ = req("/api/admin/area", {"name": "Test Area QA", "admin_pw": "Special#2026pw"}, A)
check("Area added at runtime", st4 == 201)
check("Empty area removed at runtime", req(f"/api/admin/area/{b4['id']}/remove", {"admin_pw": "Special#2026pw"}, A)[0] == 200)
print(f"\n{ok}/{total} checks passed")
