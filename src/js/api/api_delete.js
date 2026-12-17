import { API_KEY, TOKEN, BASE_URL } from "../../config/config.js";

// Base URL for Trello REST API v1 requests
const trelloApiBase = BASE_URL || "https://api.trello.com/1";

// Builds Trello OAuth Authorization headers and optional Content-Type header
function buildAuthHeaders(contentType) {
  const requestHeaders = {
    Authorization: `OAuth oauth_consumer_key="${API_KEY}", oauth_token="${TOKEN}"`,
  };

  if (contentType) {
    requestHeaders["Content-Type"] = contentType;
  }

  return requestHeaders;
}

// Sends an authenticated DELETE request to a Trello endpoint and throws on non-OK responses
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

// Permanently deletes a card by ID on Trello
export async function deleteCard(cardIdentifier) {
  return await sendDeleteRequest(`/cards/${cardIdentifier}`);
}

// Archives (closes) a list by ID on Trello using a PUT request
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

// Deletes a checklist by ID on Trello
export async function deleteChecklist(checklistIdentifier) {
  return await sendDeleteRequest(`/checklists/${checklistIdentifier}`);
}

// Deletes a single check item from a card's checklist on Trello
export async function deleteCheckItem(cardIdentifier, checkItemIdentifier) {
  return await sendDeleteRequest(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`);
}
