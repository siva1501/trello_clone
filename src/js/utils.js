import { createCard } from "./api/api_post.js";
import { archiveList } from "./api/api_delete.js";

export function createListElement(name) {
  const listDiv = document.createElement("div");
  listDiv.className = "list";

  const title = document.createElement("h3");
  title.className = "list-name";
  title.textContent = name;

  listDiv.append(title);
  return listDiv;
}

export function createCardElement(name) {
  const cardDiv = document.createElement("div");
  cardDiv.className = "card";
  cardDiv.textContent = name;
  return cardDiv;
}

export function createAddCardInput(listElement, listId, onCardAdd) {
  const cardInput = document.createElement("input");
  cardInput.type = "text";
  cardInput.placeholder = "Enter card name...";
  cardInput.className = "card-input";
  cardInput.style.display = "none";

  const addCardButton = document.createElement("button");
  addCardButton.textContent = "+ Add Card";
  addCardButton.className = "add-card-btn";

  addCardButton.addEventListener("click", () => {
    cardInput.style.display = "block";
    cardInput.focus();
  });

  cardInput.addEventListener("keydown", async (event) => {
    if (event.key === "Enter" && cardInput.value.trim() !== "") {
      const newCard = await createCard(cardInput.value.trim(), listId);
      onCardAdd(newCard);
      cardInput.value = "";
      cardInput.style.display = "none";
    }
  });

  cardInput.addEventListener("mouseleave", () => {
    cardInput.style.display = "none";
  });

  listElement.appendChild(addCardButton);
  listElement.appendChild(cardInput);
}

export function createDeleteListButton(listId, listName, listElement) {
  const deleteButton = document.createElement("button");
  deleteButton.textContent = "🗑️ Delete List";
  deleteButton.className = "delete-list-btn";

  deleteButton.addEventListener("click", async () => {
    const confirmed = confirm(`Delete list "${listName}"?`);
    if (!confirmed) return;

    const isArchived = await archiveList(listId);
    if (isArchived) {
      listElement.remove();
    } else {
      alert("Failed to delete list.");
    }
  });

  return deleteButton;
}
