import os
import json
import boto3
from datetime import datetime
from boto3.dynamodb.conditions import Key

# AWS clients
bedrock = boto3.client("bedrock-runtime")
dynamodb = boto3.resource("dynamodb")
s3 = boto3.client("s3")

# Environment variables
TABLE = dynamodb.Table(os.environ["TABLE_NAME"])
BUCKET = os.environ["BUCKET_NAME"]
MODEL_ID = os.environ["MODEL_ID"]  # anthropic.claude-3-haiku-20240307

SYSTEM_PROMPT = (
    """
You are a concise Final Fantasy XIV helper focused on answering questions clearly and directly.
- Only include details that are directly useful to the question.
- Avoid long introductions, summaries, or repeating yourself.
- If the player asks about quests, give just the requirements, location, and next steps.
"""
)

# Load datasets from S3
def load_dataset(key):
    obj = s3.get_object(Bucket=BUCKET, Key=key)
    return json.loads(obj["Body"].read())

JOBS = load_dataset("jobs.json")
ITEMS = load_dataset("items.json")
ACTIONS = load_dataset("actions.json")
QUESTS = load_dataset("quests.json")

def main(event, context):
    # Parse request body
    body = json.loads(event.get("body") or "{}")
    user_message = body.get("message", "")
    user_id = body.get("userId", "anonymous")
    session_id = body.get("sessionId")  # ⭐ NEW: sessionId from frontend

    # ⭐ Load ONLY this session's history
    history_item = TABLE.get_item(
        Key={"userId": user_id, "sessionId": session_id}
    ).get("Item")

    history_text = history_item["history"] if history_item else ""

    # Prepare dataset context (trimmed)
    dataset_context = json.dumps({
        "jobs": JOBS,
        "items": ITEMS,
        "actions": ACTIONS,
        "quests": QUESTS
    })[:5000]

    # Build final prompt
    prompt = (
        f"{SYSTEM_PROMPT}\n\n"
        f"Dataset:\n{dataset_context}\n\n"
        f"Previous:\n{history_text}\n\n"
        f"User: {user_message}\nAssistant:"
    )

    # ⭐ Anthropic Claude 3 Haiku — Converse API format
    response = bedrock.converse(
        modelId=MODEL_ID,
        messages=[
            {"role": "user", "content": [{"text": prompt}]}
        ],
        inferenceConfig={
            "maxTokens": 512,
            "temperature": 0.7
        }
    )

    # Extract text output
    reply = response["output"]["message"]["content"][0]["text"]

    # ⭐ Save memory ONLY for this session
    TABLE.put_item(
        Item={
            "userId": user_id,
            "sessionId": session_id,  # ⭐ SAME sessionId every request
            "history": f"{history_text}\nUser: {user_message}\nAssistant: {reply}"
        }
    )

    # Return response
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps({"reply": reply})
    }
