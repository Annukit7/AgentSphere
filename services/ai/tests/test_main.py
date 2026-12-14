from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_health():
    r=client.get('/health'); assert r.status_code==200 and r.json()['status']=='ok'
def test_chunking():
    r=client.post('/v1/chunks',json={'text':'one two three four','chunk_size':100,'overlap':0}); assert r.status_code==200 and len(r.json()['chunks'])==1
def test_generation_is_explicit_mock():
    r=client.post('/v1/generate',json={'prompt':'hello'}); assert r.status_code==200 and r.json()['provider']=='mock'
