import os
import sys

import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

os.environ.setdefault('SECRET_KEY', 'test-secret-key-min-32-characters-long')
os.environ.setdefault('ADMIN_PASSWORD', 'test-admin-password')

from src.read_only import MESSAGE, STILL_ALLOWED


@pytest.fixture
def client():
    from main import app
    with app.test_client() as client:
        yield client


@pytest.fixture
def production(monkeypatch):
    monkeypatch.setenv('VERCEL_ENV', 'production')


def frozen(response):
    return response.status_code == 403 and (response.get_json(silent=True) or {}).get('error') == MESSAGE


def test_every_other_write_is_refused(client, production):
    from main import app
    checked = 0
    for rule in app.url_map.iter_rules():
        for method in rule.methods - {'GET', 'HEAD', 'OPTIONS'}:
            path = rule.build({name: 1 for name in rule.arguments})[1] if rule.arguments else rule.rule
            if path in STILL_ALLOWED:
                continue
            assert frozen(client.open(path, method=method, json={})), f'{method} {path}'
            checked += 1
    assert checked > 50


def test_people_still_sign_in_and_look(client, production):
    assert client.post('/api/auth/login', json={}).status_code == 400
    assert client.get('/api/public/courts').status_code == 200


def test_allowed_paths_exist():
    from main import app
    assert STILL_ALLOWED <= {rule.rule for rule in app.url_map.iter_rules()}


def test_previews_are_not_frozen(client, monkeypatch):
    monkeypatch.setenv('VERCEL_ENV', 'preview')
    monkeypatch.delenv('FLASK_ENV', raising=False)
    assert not frozen(client.post('/api/public/schedules', json={}))
