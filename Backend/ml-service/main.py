from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from scoring.final_scorer import generate_deep_score
from scoring.bullet_scorer import score_bullet
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

app = FastAPI(title="ResumeIQ ML Scoring Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)


class ScoreRequest(BaseModel):
    resume_text: str
    jd_text: str
    parsed_resume: dict = {}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/deep-score")
async def deep_score(request: ScoreRequest):
    try:
        result = generate_deep_score(
            request.resume_text,
            request.jd_text,
            request.parsed_resume
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class BulletRequest(BaseModel):
    bullet: str

@app.post("/score-bullet")
async def score_bullet_api(request: BulletRequest):
    try:
        result = score_bullet(request.bullet)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
