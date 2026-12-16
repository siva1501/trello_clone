import { API_KEY, BOARD_ID, TOKEN } from "../../config/config.js";

export async function createCard(name, listId) {
  const response = await fetch(`https://api.trello.com/1/cards`, {
    method: "POST",
    headers: {
      Authorization: `OAuth oauth_consumer_key="${API_KEY}",oauth_token="${TOKEN}"`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      name,
      idList: listId,
    }),
  });

  const data = await response.json();
  return data;
}

export async function createList(name) {
  const boardResponse = await fetch(
    `https://api.trello.com/1/boards/${BOARD_ID}?fields=id&key=${API_KEY}&token=${TOKEN}`
  );
  const board = await boardResponse.json();

  const response = await fetch(
    `https://api.trello.com/1/lists?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        name,
        idBoard: board.id,
      }),
    }
  );

  const data = await response.json();
  return data;
}

export async function createChecklist(cardId, name) {
  const response = await fetch(
    `https://api.trello.com/1/checklists?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ idCard: cardId, name }),
    }
  );
  return await response.json();
}

export async function addCheckItem(checklistId, name) {
  const response = await fetch(
    `https://api.trello.com/1/checklists/${checklistId}/checkItems?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ name }),
    }
  );
  return await response.json();
}
