import { BOARD_ID, API_KEY, TOKEN } from "../../config/config.js";

const BASE_URL = "https://api.trello.com/1/";

export async function getLists() {
  const response = await fetch(
    `${BASE_URL}boards/${BOARD_ID}/lists?key=${API_KEY}&token=${TOKEN}`
  );
  const lists = await response.json();
  return lists;
}

export async function getCards(listId) {
  const response = await fetch(
    `${BASE_URL}lists/${listId}/cards?key=${API_KEY}&token=${TOKEN}`
  );
  const cards = await response.json();
  return cards;
}

export async function getCheckLists(cardId) {
  const response = await fetch(
    `${BASE_URL}cards/${cardId}/checklists?key=${API_KEY}&token=${TOKEN}`
  );
  const checklists = await response.json();
  return checklists;
}

export async function getCheckItems(checklistId) {
  const response = await fetch(
    `${BASE_URL}checklists/${checklistId}/checkItems?key=${API_KEY}&token=${TOKEN}`
  );
  return response.json();
}
