import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { message, userId, sessionId } = await req.json();

  const lambdaRes = await fetch(
    "https://233i3xizh3.execute-api.us-east-1.amazonaws.com/ffxiv",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, userId, sessionId }),
    }
  );

  const data = await lambdaRes.json();
  return NextResponse.json(data);
}
