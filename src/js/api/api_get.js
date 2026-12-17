import { BOARD_ID, API_KEY, TOKEN, BASE_URL } from "../../config/config.js";

const trelloApiBase = BASE_URL || "https://api.trello.com/1";

function buildAuthHeaders() {
  return {
    Authorization: `OAuth oauth_consumer_key="${API_KEY}", oauth_token="${TOKEN}"`,
  };
}

async function requestJson(endpoint) {
  const response = await fetch(`${trelloApiBase}${endpoint}`, {
    method: "GET",
    headers: buildAuthHeaders(),
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(`Trello ${response.status}: ${errorMessage}`);
  }

  return await response.json();
}

export async function getLists() {
  return await requestJson(`/boards/${BOARD_ID}/lists`);
}

export async function getCards(listId) {
  return await requestJson(`/lists/${listId}/cards`);
}

export async function getCheckLists(cardId) {
  return await requestJson(`/cards/${cardId}/checklists`);
}

export async function getCheckItems(checklistId) {
  return await requestJson(`/checklists/${checklistId}/checkItems`);
}
