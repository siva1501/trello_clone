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

// Sends a URL-encoded PUT request to Trello and returns true on success or throws on error
async function sendFormPut(endpointPath, formFields) {
  const apiResponse = await fetch(`${trelloApiBase}${endpointPath}`, {
    method: "PUT",
    headers: buildAuthHeaders("application/x-www-form-urlencoded"),
    body: new URLSearchParams(formFields),
  });

  if (!apiResponse.ok) {
    const errorMessage = await apiResponse.text();
    throw new Error(`Trello ${apiResponse.status}: ${errorMessage}`);
  }

  return true;
}

// Renames an existing list on Trello by ID
export async function updateListName(listIdentifier, updatedName) {
  return await sendFormPut(`/lists/${listIdentifier}`, { name: updatedName });
}

// Renames an existing card on Trello by ID
export async function updateCardName(cardIdentifier, updatedName) {
  return await sendFormPut(`/cards/${cardIdentifier}`, { name: updatedName });
}

// Archives (closes) a card on Trello by setting closed to "true"
export async function archiveCard(cardIdentifier) {
  return await sendFormPut(`/cards/${cardIdentifier}`, { closed: "true" });
}

// Renames an existing checklist on Trello by ID
export async function updateChecklistName(checklistIdentifier, updatedName) {
  return await sendFormPut(`/checklists/${checklistIdentifier}`, { name: updatedName });
}

// Updates a check item's completion state ("complete" or "incomplete") on a card
export async function updateCheckItemState(cardIdentifier, checkItemIdentifier, updatedState) {
  return await sendFormPut(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`, {
    state: updatedState,
  });
}

// Updates the display text/name of an existing check item on a card
export async function updateCheckItemName(cardIdentifier, checkItemIdentifier, updatedName) {
  return await sendFormPut(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`, {
    name: updatedName,
  });
}
