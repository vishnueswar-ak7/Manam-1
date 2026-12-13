
import json
from pathlib import Path
from pymongo import MongoClient

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017")

# Select database and collection
db = client["MANAM_db"]
collection = db["memes"]

# JSON dataset folder
dataset_folder = Path(__file__).parent / "MEME DATASET"

# JSON files
json_files = [
    "angry.json",
    "depression.json",
    "happy.json",
    "heart_broken.json",
    "sad.json",
    "shocked.json"
]

total_imported = 0

for filename in json_files:
    file_path = dataset_folder / filename

    with open(file_path, "r", encoding="utf-8") as file:
        memes = json.load(file)

    for meme in memes:
        meme["source_file"] = filename

    if memes:
        # Avoid duplicate imports using category + id
        collection.create_index(
            [("category", 1), ("id", 1)],
            unique=True
        )

        for meme in memes:
            collection.update_one(
                {
                    "category": meme["category"],
                    "id": meme["id"]
                },
                {"$set": meme},
                upsert=True
            )

    total_imported += len(memes)
    print(f"{filename}: {len(memes)} memes processed")

print("\nImport completed!")
print("Total memes processed:", total_imported)
print("Total memes in database:", collection.count_documents({}))

client.close()
