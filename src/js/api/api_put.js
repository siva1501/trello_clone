import { API_KEY, TOKEN } from "../../config/config.js";

export async function updateListName(listId, newName) {
  const response = await fetch(
    `https://api.trello.com/1/lists/${listId}?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ name: newName }),
    }
  );
  return response.ok;
}

export async function updateCardName(cardId, newName) {
  const response = await fetch(
    `https://api.trello.com/1/cards/${cardId}?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ name: newName }),
    }
  );
  return response.ok;
}

export async function updateCheckItemState(cardId, checkItemId, state) {
  const response = await fetch(
    `https://api.trello.com/1/cards/${cardId}/checkItem/${checkItemId}?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        state,
      }),
    }
  );

  return response.ok;
}
