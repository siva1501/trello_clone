export default async function handler(req, res) {
  const { TRELLO_API_KEY, TRELLO_API_TOKEN, TRELLO_BOARD_ID } = process.env;
  const endpointPath = req.query.endpoint || "";

  if (
    !endpointPath.startsWith("/") ||
    endpointPath.includes("..") ||
    !/^\/(boards\/__BOARD_ID__|lists|cards|checklists)/.test(endpointPath)
  ) {
    return res.status(403).json({ error: "Endpoint not allowed" });
  }

  const resolvedPath = endpointPath.replaceAll("__BOARD_ID__", TRELLO_BOARD_ID);
  const targetUrl = `https://api.trello.com/1${resolvedPath}`;

  const headers = {
    Accept: "application/json",
    Authorization: `OAuth oauth_consumer_key="${TRELLO_API_KEY}", oauth_token="${TRELLO_API_TOKEN}"`,
  };

  const requestOptions = { method: req.method, headers };

  if (req.method !== "GET" && req.method !== "HEAD") {
    const rawBody =
      typeof req.body === "string"
        ? req.body
        : new URLSearchParams(req.body || {}).toString();
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    requestOptions.body = rawBody;
  }

  const trelloResponse = await fetch(targetUrl, requestOptions);
  const responseBody = await trelloResponse.text();
  res.status(trelloResponse.status).send(responseBody);
}
