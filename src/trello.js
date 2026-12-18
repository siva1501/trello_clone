export default async function handler(req, res) {
  const { endpoint } = req.query;
  const apiKey = process.env.TRELLO_API_KEY;
  const token = process.env.TRELLO_API_TOKEN;
  const boardId = process.env.TRELLO_BOARD_ID;

  if (!endpoint) {
    return res.status(400).json({ error: "Missing endpoint parameter" });
  }

  const targetPath = endpoint.replace("BOARD_ID", boardId);
  const separator = targetPath.includes("?") ? "&" : "?";
  const url = `https://api.trello.com/1/${targetPath}${separator}key=${apiKey}&token=${token}`;

  const response = await fetch(url, {
    method: req.method,
    headers: { "Content-Type": "application/json" },
    body: req.method !== "GET" && req.method !== "HEAD" ? JSON.stringify(req.body) : undefined
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
