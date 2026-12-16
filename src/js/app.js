import { getLists, getCards } from "./api/api_get.js";
import { createList } from "./api/api_post.js";
import { updateListName } from "./api/api_put.js";
import {
  createListElement,
  createCardElement,
  createAddCardInput,
  createDeleteListButton,
} from "./utils.js";
import { showCardModal, initModalEvents } from "./ui/modal_ui.js";

const boardContent = document.querySelector(".content");
const addListContainer = document.querySelector(".add-list-btn");

function attachRenameListButton(listElement, listId) {
  const renameListButton = document.createElement("button");
  renameListButton.type = "button";
  renameListButton.className = "rename-list-btn";
  renameListButton.textContent = "✏️ Rename";
  listElement.appendChild(renameListButton);

  renameListButton.addEventListener("click", () => {
    const existingInput = listElement.querySelector(".rename-input");
    if (existingInput) {
      existingInput.remove();
      return;
    }

    const renameInput = document.createElement("input");
    renameInput.type = "text";
    renameInput.placeholder = "New list name...";
    renameInput.className = "rename-input";
    listElement.insertBefore(renameInput, renameListButton);
    renameInput.focus();

    renameInput.addEventListener("blur", () => {
      renameInput.remove();
    });

    renameInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter" && renameInput.value.trim() !== "") {
        const updatedName = renameInput.value.trim();
        const isUpdated = await updateListName(listId, updatedName);
        if (isUpdated) {
          listElement.querySelector(".list-name").textContent = updatedName;
          renameInput.remove();
        } else {
          alert("Failed to rename list.");
        }
      } else if (event.key === "Escape") {
        renameInput.remove();
      }
    });
  });
}

function appendCardToList(listElement, card) {
  if (!card || !card.id) return;
  const cardElement = createCardElement(card.name);
  cardElement.dataset.id = card.id;
  cardElement.addEventListener("click", () => showCardModal(card));
  listElement.insertBefore(cardElement, listElement.querySelector(".add-card-btn"));
}

function buildListCard(list) {
  const listElement = createListElement(list.name);
  boardContent.insertBefore(listElement, addListContainer);

  createAddCardInput(listElement, list.id, (card) => appendCardToList(listElement, card));

  const deleteListButton = createDeleteListButton(list.id, list.name, listElement);
  listElement.appendChild(deleteListButton);
  attachRenameListButton(listElement, list.id);

  return listElement;
}

function initAddListControls() {
  const listInput = document.createElement("input");
  listInput.type = "text";
  listInput.className = "list-input";
  listInput.placeholder = "Enter list name...";
  listInput.style.display = "none";
  addListContainer.appendChild(listInput);

  const createListButton = document.createElement("button");
  createListButton.type = "button";
  createListButton.className = "add-list";
  createListButton.textContent = "Add list";
  createListButton.style.display = "none";
  addListContainer.appendChild(createListButton);

  addListContainer.addEventListener("click", () => {
    listInput.style.display = "block";
    createListButton.style.display = "block";
    listInput.focus();
  });

  listInput.addEventListener("click", (event) => event.stopPropagation());

  document.addEventListener("click", (event) => {
    if (!addListContainer.contains(event.target)) {
      listInput.value = "";
      listInput.style.display = "none";
      createListButton.style.display = "none";
    }
  });

  async function handleCreateList() {
    const listName = listInput.value.trim();
    if (!listName) {
      listInput.focus();
      return;
    }

    try {
      const newList = await createList(listName);
      if (!newList || !newList.id) {
        console.error("Invalid createList response:", newList);
        alert("Failed to create list on Trello.");
        return;
      }

      buildListCard(newList);
      listInput.value = "";
      listInput.style.display = "none";
      createListButton.style.display = "none";
    } catch (error) {
      console.error("Error creating list:", error);
      alert("Error creating list. Check the console for details.");
    }
  }

  listInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") handleCreateList();
    if (event.key === "Escape") {
      listInput.value = "";
      listInput.style.display = "none";
      createListButton.style.display = "none";
    }
  });

  createListButton.addEventListener("click", (event) => {
    event.stopPropagation();
    handleCreateList();
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  initModalEvents();
  initAddListControls();

  try {
    const lists = await getLists();
    if (Array.isArray(lists)) {
      for (const list of lists) {
        const listElement = buildListCard(list);
        const cards = await getCards(list.id);

        if (Array.isArray(cards)) {
          cards.forEach((card) => appendCardToList(listElement, card));
        }
      }
    }
  } catch (error) {
    console.error("Failed to load board lists:", error);
  }
});
