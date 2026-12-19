
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient

app = FastAPI(title="MANAM API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient("mongodb://127.0.0.1:27017")
db = client["MANAM_db"]
memes_collection = db["memes"]


@app.get("/")
def home():
    return {"message": "MANAM Backend is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/memes")
def get_memes(category: str = None):
    query = {}

    if category:
        query["category"] = category.lower()

    return list(memes_collection.find({}, {"_id": 0}) if not query
                else memes_collection.find(query, {"_id": 0}))


@app.get("/categories")
def get_categories():
    return memes_collection.distinct("category")
