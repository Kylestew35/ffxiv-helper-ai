import requests
import boto3
import json

s3 = boto3.client("s3")
BUCKET = "ffxiv-data-bucket"

def fetch(endpoint, filename):
    data = requests.get(endpoint).json()
    s3.put_object(
        Bucket=BUCKET,
        Key=filename,
        Body=json.dumps(data),
        ContentType="application/json"
    )
    print(f"Uploaded {filename}")

fetch("https://xivapi.com/classjob", "jobs.json")
fetch("https://xivapi.com/item", "items.json")
fetch("https://xivapi.com/action", "actions.json")
fetch("https://xivapi.com/quest", "quests.json")
fetch("https://xivapi.com/search?string=ffxiv", "search.json")

print("All datasets uploaded.")
