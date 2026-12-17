import { API_KEY, BOARD_ID, TOKEN, BASE_URL } from "../../config/config.js";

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

// Sends a URL-encoded POST request to Trello and returns parsed JSON or throws on error
async function sendFormPost(endpointPath, formFields) {
  const apiResponse = await fetch(`${trelloApiBase}${endpointPath}`, {
    method: "POST",
    headers: buildAuthHeaders("application/x-www-form-urlencoded"),
    body: new URLSearchParams(formFields),
  });

  if (!apiResponse.ok) {
    const errorMessage = await apiResponse.text();
    throw new Error(`Trello ${apiResponse.status}: ${errorMessage}`);
  }

  return await apiResponse.json();
}

// Creates a new card inside the specified Trello list
export async function createCard(cardTitle, listIdentifier) {
  return await sendFormPost("/cards", {
    name: cardTitle,
    idList: listIdentifier,
  });
}

// Resolves the target board ID from Trello and creates a new list on that board
export async function createList(listTitle) {
  const boardResponse = await fetch(`${trelloApiBase}/boards/${BOARD_ID}?fields=id`, {
    method: "GET",
    headers: buildAuthHeaders(),
  });

  if (!boardResponse.ok) {
    const errorMessage = await boardResponse.text();
    throw new Error(`Trello ${boardResponse.status}: ${errorMessage}`);
  }

  const boardRecord = await boardResponse.json();

  return await sendFormPost("/lists", {
    name: listTitle,
    idBoard: boardRecord.id,
  });
}

// Creates a new checklist attached to a given card ID
export async function createChecklist(cardIdentifier, checklistTitle) {
  return await sendFormPost("/checklists", {
    idCard: cardIdentifier,
    name: checklistTitle,
  });
}

// Adds a new check item to an existing checklist on Trello
export async function addCheckItem(checklistIdentifier, checkItemTitle) {
  return await sendFormPost(`/checklists/${checklistIdentifier}/checkItems`, {
    name: checkItemTitle,
  });
}
