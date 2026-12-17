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

export async function updateListName(listIdentifier, updatedName) {
  return await sendFormPut(`/lists/${listIdentifier}`, { name: updatedName });
}

export async function updateCardName(cardIdentifier, updatedName) {
  return await sendFormPut(`/cards/${cardIdentifier}`, { name: updatedName });
}

export async function archiveCard(cardIdentifier) {
  return await sendFormPut(`/cards/${cardIdentifier}`, { closed: "true" });
}

export async function updateChecklistName(checklistIdentifier, updatedName) {
  return await sendFormPut(`/checklists/${checklistIdentifier}`, { name: updatedName });
}

export async function updateCheckItemState(cardIdentifier, checkItemIdentifier, updatedState) {
  return await sendFormPut(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`, {
    state: updatedState,
  });
}

export async function updateCheckItemName(cardIdentifier, checkItemIdentifier, updatedName) {
  return await sendFormPut(`/cards/${cardIdentifier}/checkItem/${checkItemIdentifier}`, {
    name: updatedName,
  });
}
