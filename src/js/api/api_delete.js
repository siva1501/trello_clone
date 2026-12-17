import { API_KEY, TOKEN, BASE_URL } from "../../config/config.js";

const trelloApiBase = BASE_URL || "https://api.trello.com/1";

function buildAuthHeaders(contentType) {
  const requestHeaders = {
    Authorization: `OAuth oauth_consumer_key="${API_KEY}", oauth_token="${TOKEN}"`,
  };

  if (contentType) {
    requestHeaders["Content-Type"] = contentType;
  }

  return requestHeaders;
}

async function sendDeleteRequest(endpointPath) {
  const apiResponse = await fetch(`${trelloApiBase}${endpointPath}`, {
    method: "DELETE",
    headers: buildAuthHeaders(),
  });

  if (!apiResponse.ok) {
    const errorMessage = await apiResponse.text();
    throw new Error(`Trello ${apiResponse.status}: ${errorMessage}`);
  }

  return true;
}

export async function deleteCard(cardIdentifier) {
  return await sendDeleteRequest(`/cards/${cardIdentifier}`);
}

export async function archiveList(listIdentifier) {
  const apiResponse = await fetch(`${trelloApiBase}/lists/${listIdentifier}/closed`, {
    method: "PUT",
    headers: buildAuthHeaders("application/x-www-form-urlencoded"),
    body: new URLSearchParams({ value: "true" }),
  });

  if (!apiResponse.ok) {
    const errorMessage = await apiResponse.text();
    throw new Error(`Trello ${apiResponse.status}: ${errorMessage}`);
  }

  return true;
}

export async function deleteChecklist(checklistIdentifier) {
  return await sendDeleteRequest(`/checklists/${checklistIdentifier}`);
}

export async function deleteCheckItem(cardIdentifier, checkItemIdentifier) {
  return await sendDeleteRequest(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`);
}
