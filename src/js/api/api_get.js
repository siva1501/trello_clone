import { BOARD_ID, API_KEY, TOKEN, BASE_URL } from "../../config/config.js";

// Base URL for Trello REST API v1 requests
const trelloApiBase = BASE_URL || "https://api.trello.com/1";

// Builds Trello OAuth Authorization header using configured API key and token
function buildAuthHeaders() {
  return {
    Authorization: `OAuth oauth_consumer_key="${API_KEY}", oauth_token="${TOKEN}"`,
  };
}

// Sends an authenticated GET request to a Trello endpoint and returns parsed JSON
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

// Fetches all active lists on the configured Trello board
export async function getLists() {
  return await requestJson(`/boards/${BOARD_ID}/lists`);
}

// Fetches all cards belonging to a given list ID
export async function getCards(listId) {
  return await requestJson(`/lists/${listId}/cards`);
}

// Fetches all checklists attached to a given card ID
export async function getCheckLists(cardId) {
  return await requestJson(`/cards/${cardId}/checklists`);
}

// Fetches all check items inside a given checklist ID
export async function getCheckItems(checklistId) {
  return await requestJson(`/checklists/${checklistId}/checkItems`);
}
