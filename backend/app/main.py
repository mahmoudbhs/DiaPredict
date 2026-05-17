from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .services.ml_service import train_model
from .routers import auth, predict, dashboard, model, data, stats, contact

Base.metadata.create_all(bind=engine)
train_model()

app = FastAPI(title="Diabetes Risk API", version="1.0.0")

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(dashboard.router)
app.include_router(model.router)
app.include_router(data.router)
app.include_router(stats.router)
app.include_router(contact.router)


@app.get("/")
def root():
    return {"message": "API de prediction du risque de diabete"}
