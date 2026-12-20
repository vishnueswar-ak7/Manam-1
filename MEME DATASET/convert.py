
import os
import json

# Get the location of this Python file
base_dir = os.path.dirname(os.path.abspath(__file__))

categories = [
    "angry",
    "depression",
    "happy",
    "heart broken",
    "sad",
    "shocked"
]

for category in categories:

    folder = os.path.join(base_dir, category)
    memes = []

    if not os.path.exists(folder):
        print("Missing folder:", category)
        continue

    for i, filename in enumerate(sorted(os.listdir(folder)), 1):

        if filename.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):

            memes.append({
                "id": i,
                "image": f"{category}/{filename}",
                "category": category
            })

    output_file = category.replace(" ", "_") + ".json"

    with open(os.path.join(base_dir, output_file), "w", encoding="utf-8") as f:
        json.dump(memes, f, indent=4, ensure_ascii=False)

    print(f"{output_file}: {len(memes)} memes")

print("Conversion completed!")
