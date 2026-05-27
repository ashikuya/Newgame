"""Backend tests for Fleecys game"""
import os
import time
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://fleecy-game.preview.emergentagent.com").rstrip("/")

TS = int(time.time())
TEST_USER = {
    "username": f"TEST_user_{TS}",
    "email": f"test_user_{TS}@example.com",
    "password": "TestPass123!",
}


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# Auth
def test_register(session):
    r = session.post(f"{BASE_URL}/api/auth/register", json=TEST_USER)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["username"] == TEST_USER["username"]
    assert data["email"] == TEST_USER["email"].lower()
    assert data["level"] == 1
    assert data["taler"] == 100
    assert "id" in data
    # cookies set
    assert "access_token" in session.cookies


def test_register_duplicate_email(session):
    s2 = requests.Session()
    r = s2.post(f"{BASE_URL}/api/auth/register", json=TEST_USER)
    assert r.status_code == 400


def test_auth_me(session):
    r = session.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["username"] == TEST_USER["username"]


def test_login_invalid(session):
    s2 = requests.Session()
    r = s2.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_USER["email"], "password": "WrongPass"})
    assert r.status_code == 401


def test_login_valid():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_USER["email"], "password": TEST_USER["password"]})
    assert r.status_code == 200, r.text
    assert "access_token" in s.cookies


# Fleecys
def test_get_fleecys_has_starter(session):
    r = session.get(f"{BASE_URL}/api/fleecys")
    assert r.status_code == 200, r.text
    fleecys = r.json()
    assert isinstance(fleecys, list)
    assert len(fleecys) >= 1, "Expected at least starter fleecy"
    starter = fleecys[0]
    # Critical: id field needed by frontend
    assert "id" in starter, f"Fleecy missing 'id' field! Keys: {list(starter.keys())}"
    assert starter["name"] == "Starter Fleecy"
    assert starter["hunger"] == 100


def test_care_fleecy(session):
    r = session.get(f"{BASE_URL}/api/fleecys")
    fleecys = r.json()
    assert len(fleecys) >= 1
    fleecy_id = fleecys[0].get("id")
    if not fleecy_id:
        pytest.skip("No id field on fleecy - cannot test care")
    # First reduce hunger by reading current then we test feed (already 100)
    r = session.put(f"{BASE_URL}/api/fleecys/{fleecy_id}/care", json={"action": "feed"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["hunger"] == 100  # capped


# Community
def test_community_players(session):
    r = session.get(f"{BASE_URL}/api/community/players")
    assert r.status_code == 200, r.text
    players = r.json()
    assert isinstance(players, list)
    assert len(players) >= 1
    # Check fleecy_count is correct (should be >= 1 for our user with starter)
    found = next((p for p in players if p["username"] == TEST_USER["username"]), None)
    assert found is not None, f"Test user not in players list. Players: {[p['username'] for p in players]}"
    assert found["fleecy_count"] >= 1, f"fleecy_count should be >= 1, got {found['fleecy_count']}"


def test_community_activities(session):
    r = session.get(f"{BASE_URL}/api/community/activities")
    assert r.status_code == 200, r.text
    assert isinstance(r.json(), list)


# Property
def test_property(session):
    r = session.get(f"{BASE_URL}/api/property")
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["owner"] == TEST_USER["username"]
    assert data["current_fleecys"] >= 1
    assert data["land_size"] >= 1


# Breeding - only test invalid cases to avoid slow image generation
def test_breed_same_parent(session):
    r = session.get(f"{BASE_URL}/api/fleecys")
    fleecys = r.json()
    if not fleecys or "id" not in fleecys[0]:
        pytest.skip("No fleecy id available")
    fid = fleecys[0]["id"]
    r = session.post(f"{BASE_URL}/api/fleecys/breed", json={"parent1_id": fid, "parent2_id": fid, "name": "TEST_baby"})
    assert r.status_code == 400


# Logout
def test_logout(session):
    r = session.post(f"{BASE_URL}/api/auth/logout")
    assert r.status_code == 200
    r = session.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


def test_unauthenticated_access():
    s = requests.Session()
    r = s.get(f"{BASE_URL}/api/fleecys")
    assert r.status_code == 401
