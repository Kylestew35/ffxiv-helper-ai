export async function sendMessage(message: string, userId: string, sessionId: string) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, userId, sessionId }),
  });

  const data = await res.json();
  return data.reply;
}
