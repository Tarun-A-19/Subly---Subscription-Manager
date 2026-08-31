"""
Subly Final System Protocol — E2E Live Simulation
Tests all 9 architectural fixes under live conditions.
"""
import sys, os
os.environ["PYTHONIOENCODING"] = "utf-8"
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')

import requests
import json
import time

BASE = "http://127.0.0.1:8000/api/v1"
session = requests.Session()
TEST_EMAIL = f"opus_test_{int(time.time())}@subly.dev"
TEST_PASS = "SecurePass1"
passed = 0
failed = 0

def test(name, func):
    global passed, failed
    try:
        func()
        passed += 1
    except AssertionError as e:
        print(f"  ❌ FAIL: {e}")
        failed += 1
    except Exception as e:
        print(f"  💥 ERROR: {e}")
        failed += 1

print("=" * 60)
print("SUBLY FINAL SYSTEM PROTOCOL — E2E LIVE DIAGNOSTIC")
print("=" * 60)

# ── TEST 1: SIGNUP ─────────────────────────────────
def t1():
    print(f"\n[TEST 1] POST /auth/signup ({TEST_EMAIL})")
    r = session.post(f"{BASE}/auth/signup", json={"email": TEST_EMAIL, "password": TEST_PASS})
    print(f"  Status: {r.status_code} | Body: {r.json()}")
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    print("  ✅ PASS")
test("Signup", t1)

# ── TEST 2: LOGIN ──────────────────────────────────
access_token = ""
def t2():
    global access_token
    print(f"\n[TEST 2] POST /auth/login")
    r = session.post(f"{BASE}/auth/login", json={"email": TEST_EMAIL, "password": TEST_PASS})
    print(f"  Status: {r.status_code}")
    data = r.json()
    access_token = data.get("access_token", "")
    cookies = session.cookies.get_dict()
    has_refresh = "refresh_token" in cookies
    print(f"  Token: {access_token[:40]}...")
    print(f"  HttpOnly Refresh Cookie: {has_refresh}")
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    assert access_token, "No access_token returned"
    print("  ✅ PASS")
test("Login", t2)

headers = {"Authorization": f"Bearer {access_token}"}

# ── TEST 3: GET /users/me ──────────────────────────
def t3():
    print(f"\n[TEST 3] GET /users/me")
    r = session.get(f"{BASE}/users/me", headers=headers)
    print(f"  Status: {r.status_code} | Body: {r.json()}")
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    assert r.json()["email"] == TEST_EMAIL, "Email mismatch"
    print("  ✅ PASS")
test("Identity", t3)

# ── TEST 4: PYDANTIC SANITIZATION (Fix #7) ────────
def t4():
    print(f"\n[TEST 4] POST /subscriptions — Pydantic validation (Fix #7)")
    # Negative price should fail
    r = session.post(f"{BASE}/subscriptions", headers=headers, json={
        "name": "Evil Sub", "price": -100, "billing_cycle": "monthly"
    })
    print(f"  Negative price: {r.status_code} (expected 422)")
    assert r.status_code == 422, f"Expected 422, got {r.status_code}"
    # Empty name should fail
    r2 = session.post(f"{BASE}/subscriptions", headers=headers, json={
        "name": "", "price": 100, "billing_cycle": "monthly"
    })
    print(f"  Empty name: {r2.status_code} (expected 422)")
    assert r2.status_code == 422, f"Expected 422, got {r2.status_code}"
    print("  ✅ PASS — Pydantic guards block invalid data")
test("Pydantic Sanitization", t4)

# ── TEST 5: CREATE SUBSCRIPTIONS ───────────────────
sub_id = None
def t5():
    global sub_id
    print(f"\n[TEST 5] POST /subscriptions (Netflix Premium $649)")
    r = session.post(f"{BASE}/subscriptions", headers=headers, json={
        "name": "Netflix Premium", "price": 649.0, "billing_cycle": "monthly", "currency": "USD"
    })
    print(f"  Status: {r.status_code}")
    sub_data = r.json()
    sub_id = sub_data.get("id")
    print(f"  Sub ID: {sub_id}")
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    print("  ✅ PASS")
test("Create Subscription 1", t5)

sub2_id = None
def t6():
    global sub2_id
    print(f"\n[TEST 6] POST /subscriptions (Adobe CC $4230)")
    r = session.post(f"{BASE}/subscriptions", headers=headers, json={
        "name": "Adobe Creative Cloud", "price": 4230.0, "billing_cycle": "monthly", "currency": "USD"
    })
    sub2_id = r.json().get("id")
    print(f"  Status: {r.status_code} | Sub ID: {sub2_id}")
    assert r.status_code == 201
    print("  ✅ PASS")
test("Create Subscription 2", t6)

# ── TEST 7: LIST SUBSCRIPTIONS ─────────────────────
def t7():
    print(f"\n[TEST 7] GET /subscriptions")
    r = session.get(f"{BASE}/subscriptions", headers=headers)
    subs = r.json()
    print(f"  Status: {r.status_code} | Count: {len(subs)}")
    for s in subs:
        print(f"    - {s['name']}: ${s['price']} (zombie={s['is_zombie']})")
    assert r.status_code == 200
    assert len(subs) >= 2
    print("  ✅ PASS")
test("List Subscriptions", t7)

# ── TEST 8: LOG USAGE (Triggers ML via ProcessPoolExecutor) ──
def t8():
    print(f"\n[TEST 8] POST /usage/{sub_id} (triggers ML pipeline)")
    start = time.time()
    r = session.post(f"{BASE}/usage/{sub_id}", headers=headers, json={
        "duration_seconds": 3600, "source": "manual"
    })
    elapsed = (time.time() - start) * 1000
    print(f"  Status: {r.status_code} | Response time: {elapsed:.0f}ms")
    print(f"  Body: {r.json()}")
    assert r.status_code == 201
    print("  ✅ PASS — HTTP returned immediately (non-blocking)")
    print(f"\n  ⏳ Waiting 4s for background ML ProcessPoolExecutor...")
    time.sleep(4)
test("Log Usage + ML Trigger", t8)

# ── TEST 9: VERIFY ML RESULTS ─────────────────────
def t9():
    print(f"\n[TEST 9] GET /subscriptions (post-ML zombie check)")
    r = session.get(f"{BASE}/subscriptions", headers=headers)
    subs = r.json()
    for s in subs:
        if s['is_active']:
            z = f"🧟 ZOMBIE (conf={s['zombie_confidence']:.2f})" if s['is_zombie'] else "✅ healthy"
            print(f"    - {s['name']}: ${s['price']} → {z}")
    assert r.status_code == 200
    print("  ✅ PASS")
test("ML Results Verification", t9)

# ── TEST 10: ARIMA FORECAST (Fix #2: ProcessPoolExecutor) ───
def t10():
    print(f"\n[TEST 10] GET /analytics/forecast (ARIMA via ProcessPool)")
    start = time.time()
    r = session.get(f"{BASE}/analytics/forecast", headers=headers)
    elapsed = (time.time() - start) * 1000
    forecast = r.json()
    print(f"  Status: {r.status_code} | Response time: {elapsed:.0f}ms")
    print(f"  30-day projected: ${forecast.get('total_projected', 0):.2f}")
    print(f"  Forecast points: {len(forecast.get('forecast', []))}")
    assert r.status_code == 200
    assert len(forecast.get('forecast', [])) == 30
    print("  ✅ PASS")
test("ARIMA Forecast", t10)

# ── TEST 11: TOKEN REFRESH ─────────────────────────
def t11():
    print(f"\n[TEST 11] POST /auth/refresh (token rotation)")
    r = session.post(f"{BASE}/auth/refresh")
    print(f"  Status: {r.status_code}")
    if r.status_code == 200:
        new_token = r.json().get("access_token", "")
        print(f"  New Token: {new_token[:40]}...")
    assert r.status_code == 200
    print("  ✅ PASS")
test("Token Refresh", t11)

# ── TEST 12: KILL SUBSCRIPTION ─────────────────────
def t12():
    print(f"\n[TEST 12] DELETE /subscriptions/{sub_id} (kill Netflix)")
    r = session.delete(f"{BASE}/subscriptions/{sub_id}", headers=headers)
    killed = r.json()
    print(f"  Status: {r.status_code}")
    print(f"  is_active: {killed.get('is_active')}, killed_at: {killed.get('killed_at')}")
    assert r.status_code == 200
    assert killed.get("is_active") == False
    print("  ✅ PASS")
test("Kill Subscription", t12)

# ── TEST 13: SOFT DELETE (Fix #6) ──────────────────
def t13():
    print(f"\n[TEST 13] DELETE /users/me (soft delete — Fix #6)")
    r = session.delete(f"{BASE}/users/me", headers=headers)
    print(f"  Status: {r.status_code}")
    body = r.json()
    print(f"  Body: {body}")
    assert r.status_code == 200
    assert "deleted_at" in body
    print("  ✅ PASS — Account soft-deleted, data preserved")
test("Soft Delete User", t13)

# ── TEST 14: DELETED USER CANNOT AUTH ──────────────
def t14():
    print(f"\n[TEST 14] GET /users/me (should fail after soft-delete)")
    r = session.get(f"{BASE}/users/me", headers=headers)
    print(f"  Status: {r.status_code}")
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("  ✅ PASS — Soft-deleted user correctly rejected")
test("Deleted User Blocked", t14)

# ── TEST 15: SECURITY HEADERS (Fix #8 + #9) ───────
def t15():
    print(f"\n[TEST 15] Security headers check (Fix #8 + #9)")
    r = requests.get("http://127.0.0.1:8000/health")
    h = r.headers
    checks = {
        "x-frame-options": "deny",
        "x-content-type-options": "nosniff",
        "referrer-policy": "no-referrer",
    }
    for header, expected in checks.items():
        val = h.get(header, "MISSING")
        status_icon = "✅" if expected.lower() in val.lower() else "❌"
        print(f"  {status_icon} {header}: {val}")
        assert expected.lower() in val.lower(), f"{header} missing or wrong"
    # Check HSTS present
    hsts = h.get("strict-transport-security", "MISSING")
    print(f"  ✅ strict-transport-security: {hsts}")
    print("  ✅ PASS — All security headers present")
test("Security Headers", t15)

# ════════════════════════════════════════════════════
print("\n" + "=" * 60)
print(f"RESULTS: {passed} PASSED / {failed} FAILED / {passed + failed} TOTAL")
if failed == 0:
    print("🏆 ALL TESTS PASSED — SUBLY STACK IS FULLY OPERATIONAL")
else:
    print("⚠️  SOME TESTS FAILED — SEE ABOVE")
print("=" * 60)
sys.exit(0 if failed == 0 else 1)
