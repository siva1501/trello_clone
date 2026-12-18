import { createCard } from "../api/api_post.js";
import { archiveList } from "../api/api_delete.js";

// Creates the outer list column along with a header wrapper and clickable list title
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

// Creates a single card element with its title text
export function createCardElement(name) {
  const cardElement = document.createElement("div");
  cardElement.className = "card";
  cardElement.textContent = name;
  return cardElement;
}

// Adds the "+ Add Card" button and inline input to a list and creates cards via the Trello API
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

  // Guard flag to prevent duplicate POST requests while a card is being created
  let isCreatingCard = false;

  // Reveal and focus the card name input when "+ Add Card" is clicked
  addCardButton.addEventListener("click", () => {
    cardInput.style.display = "block";
    cardInput.focus();
  });

  // Validate input, send POST request to Trello, and pass the new card back to the caller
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

  // Submit on Enter or reset and hide the input on Escape
  cardInput.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      await handleCreateCard();
    } else if (event.key === "Escape") {
      cardInput.value = "";
      cardInput.style.display = "none";
    }
  });

  // Hide empty/canceled input on blur without clobbering an active submission
  cardInput.addEventListener("blur", () => {
    if (!isCreatingCard) {
      cardInput.value = "";
      cardInput.style.display = "none";
    }
  });

  listContainer.appendChild(addCardButton);
  listContainer.appendChild(cardInput);
}

// Creates a "Delete List" button that confirms, archives the list on Trello, and removes it from the DOM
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
