import { API_KEY, BOARD_ID, TOKEN, BASE_URL } from "../../config/config.js";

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

export async function createCard(cardTitle, listIdentifier) {
  return await sendFormPost("/cards", {
    name: cardTitle,
    idList: listIdentifier,
  });
}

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

export async function createChecklist(cardIdentifier, checklistTitle) {
  return await sendFormPost("/checklists", {
    idCard: cardIdentifier,
    name: checklistTitle,
  });
}

export async function addCheckItem(checklistIdentifier, checkItemTitle) {
  return await sendFormPost(`/checklists/${checklistIdentifier}/checkItems`, {
    name: checkItemTitle,
  });
}
