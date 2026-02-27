from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.init_db import init_database

from api import complaints
from api import upvote
from api import status
from api import verify
from api import rewards
from api import markers
from api import ledger
from api import auth

app = FastAPI(
    title="Smart Urban Grievance System",
    description="AI powered civic complaint intelligence platform",
    version="1.0"
)

# -------- CORS --------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- STARTUP --------
@app.on_event("startup")
def startup_event():
    init_database()

# -------- ROUTERS --------
app.include_router(complaints.router, prefix="/complaints", tags=["Complaints"])
app.include_router(upvote.router, prefix="/upvote", tags=["Upvote"])
app.include_router(status.router, prefix="/status", tags=["Status"])
app.include_router(verify.router, prefix="/verify", tags=["Verify"])
app.include_router(rewards.router, prefix="/rewards", tags=["Rewards"])
app.include_router(markers.router, prefix="/map", tags=["Map"])
app.include_router(ledger.router, prefix="/ledger", tags=["Ledger"])
app.include_router(auth.router, prefix="/auth", tags=["Auth"])

@app.get("/")
def root():
    return {
        "message": "Smart Urban Grievance System API Running",
        "docs": "/docs"
    }