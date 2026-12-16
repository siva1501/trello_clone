import { API_KEY, TOKEN } from "../../config/config.js";

export async function deleteCard(cardId) {
  const response = await fetch(
    `https://api.trello.com/1/cards/${cardId}?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "DELETE",
    }
  );
  return response.ok;
}

export async function archiveList(listId) {
  const response = await fetch(
    `https://api.trello.com/1/lists/${listId}/closed?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ value: "true" }),
    }
  );
  return response.ok;
}

export async function deleteChecklist(checklistId) {
  const response = await fetch(
    `https://api.trello.com/1/checklists/${checklistId}?key=${API_KEY}&token=${TOKEN}`,
    {
      method: "DELETE",
    }
  );
  return response.ok;
}

export async function deleteCheckItem(cardId, checkItemId) {
  const response = await fetch(
    `https://api.trello.com/1/cards/${cardId}/checkItem/${checkItemId}?key=${API_KEY}&token=${TOKEN}`,
    { method: "DELETE" }
  );
  return response.ok;
}
