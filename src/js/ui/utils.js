import { createCard } from "../api/api_post.js";
import { archiveList } from "../api/api_delete.js";

export function createListElement(name) {
  const listContainer = document.createElement("div");
  listContainer.className = "list";

  const listHeader = document.createElement("div");
  listHeader.className = "list-header";

  const listTitle = document.createElement("h3");
  listTitle.className = "list-name";
  listTitle.textContent = name;
  listTitle.title = "Click to rename list";

  listHeader.appendChild(listTitle);
  listContainer.appendChild(listHeader);

  return listContainer;
}

export function createCardElement(name) {
  const cardElement = document.createElement("div");
  cardElement.className = "card";
  cardElement.textContent = name;
  return cardElement;
}

export function createAddCardInput(listContainer, listId, onCardAdded) {
  const cardInput = document.createElement("input");
  cardInput.type = "text";
  cardInput.placeholder = "Enter card name...";
  cardInput.className = "card-input";
  cardInput.style.display = "none";

  const addCardButton = document.createElement("button");
  addCardButton.type = "button";
  addCardButton.textContent = "+ Add Card";
  addCardButton.className = "add-card-btn";

  let isCreatingCard = false;

  addCardButton.addEventListener("click", () => {
    cardInput.style.display = "block";
    cardInput.focus();
  });

  async function handleCreateCard() {
    if (isCreatingCard) return;
    const cardName = cardInput.value.trim();
    if (!cardName) {
      cardInput.value = "";
      cardInput.style.display = "none";
      return;
    }

    isCreatingCard = true;
    try {
      const createdCard = await createCard(cardName, listId);
      onCardAdded(createdCard);
      cardInput.value = "";
      cardInput.style.display = "none";
    } catch (error) {
      console.error("Error creating card:", error);
      alert(`Error creating card: ${error.message}`);
    } finally {
      isCreatingCard = false;
    }
  }

  cardInput.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      await handleCreateCard();
    } else if (event.key === "Escape") {
      cardInput.value = "";
      cardInput.style.display = "none";
    }
  });

  cardInput.addEventListener("blur", () => {
    if (!isCreatingCard) {
      cardInput.value = "";
      cardInput.style.display = "none";
    }
  });

  listContainer.appendChild(addCardButton);
  listContainer.appendChild(cardInput);
}

export function createDeleteListButton(listId, listName, listContainer) {
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete List";
  deleteButton.className = "delete-list-btn";

  deleteButton.addEventListener("click", async (event) => {
    event.stopPropagation();
    const confirmed = confirm(`Delete list "${listName}"?`);
    if (!confirmed) return;

    const isArchived = await archiveList(listId);
    if (isArchived) {
      listContainer.remove();
    } else {
      alert("Failed to delete list.");
    }
  });

  return deleteButton;
}
