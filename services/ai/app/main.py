from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel, Field
from hashlib import sha256
from pathlib import Path
import re
app = FastAPI(title="AgentSphere AI Service", version="1.0.0")
class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=12000)
    max_tokens: int = Field(default=512, ge=1, le=4096)
class ChunkRequest(BaseModel):
    text: str = Field(min_length=1, max_length=200000)
    chunk_size: int = Field(default=800, ge=100, le=4000)
    overlap: int = Field(default=100, ge=0, le=500)
@app.get('/health')
def health(): return {"status":"ok","service":"agentsphere-ai"}
@app.post('/v1/generate')
def generate(body: GenerateRequest):
    # Explicit demo adapter: no external provider is called until configured.
    return {"provider":"mock","model":"mock-provider","text":"Demo provider response. Configure a provider adapter and secret to enable live generation.","usage":{"input_tokens":len(body.prompt.split()),"output_tokens":18},"finish_reason":"stop"}
@app.post('/v1/chunks')
def chunks(body: ChunkRequest):
    words=body.text.split(); size=body.chunk_size; step=max(1,size-body.overlap)
    result=[" ".join(words[i:i+size]) for i in range(0,len(words),step)]
    return {"chunks":[{"index":i,"text":part,"checksum":sha256(part.encode()).hexdigest()} for i,part in enumerate(result)]}
@app.post('/v1/ingest')
async def ingest(file: UploadFile = File(...)):
    allowed={'.txt','.md','.csv'}
    suffix=Path(file.filename or '').suffix.lower()
    if suffix not in allowed: raise HTTPException(status_code=415, detail='Supported formats: .txt, .md, .csv')
    raw=await file.read(2_000_001)
    if len(raw)>2_000_000: raise HTTPException(status_code=413, detail='File exceeds 2 MB limit')
    try: content=raw.decode('utf-8')
    except UnicodeDecodeError: raise HTTPException(status_code=400, detail='File must be UTF-8 text')
    words=re.sub(r'\s+',' ',content).strip().split(); size=500; chunks=[' '.join(words[i:i+size]) for i in range(0,len(words),size)]
    return {"filename":file.filename,"status":"PROCESSED","characters":len(content),"chunks":[{"index":i,"text":c,"checksum":sha256(c.encode()).hexdigest()} for i,c in enumerate(chunks)]}
