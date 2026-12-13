from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")

db = client["MANAM_db"]
collection = db["memes"]

# Fetch all happy memes
memes = collection.find({"category": "happy"})

for meme in memes:
    print(meme["image"])

client.close()