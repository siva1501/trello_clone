import { getLists, getCards } from "./api/api_get.js";
import { createList } from "./api/api_post.js";
import { updateListName } from "./api/api_put.js";
import {
  createListElement,
  createCardElement,
  createAddCardInput,
  createDeleteListButton,
} from "./ui/utils.js";
import { showCardModal, initModalEvents } from "./ui/modal_ui.js";

// Main board container where list columns are rendered
const boardContent = document.querySelector(".content");

// Container holding the "+ Add Another List" control
const addListContainer = document.querySelector(".add-list-btn");

// Allows renaming a list inline by clicking directly on its title text
function enableClickableListRename(listContainer, listData) {
  const listHeader = listContainer.querySelector(".list-header");
  const listTitle = listContainer.querySelector(".list-name");
  const deleteListButton = listContainer.querySelector(".delete-list-btn");

  if (!listHeader || !listTitle) return;

  listTitle.addEventListener("click", () => {
    if (listHeader.querySelector(".rename-input")) return;

    listTitle.style.display = "none";

    const renameInput = document.createElement("input");
    renameInput.type = "text";
    renameInput.placeholder = "New list name...";
    renameInput.className = "rename-input";
    renameInput.value = listTitle.textContent;

    if (deleteListButton) {
      listHeader.insertBefore(renameInput, deleteListButton);
    } else {
      listHeader.appendChild(renameInput);
    }

    renameInput.focus();
    renameInput.select();

    let isSavingListName = false;

    const closeRenameInput = () => {
      renameInput.remove();
      listTitle.style.display = "block";
    };

    const saveListName = async () => {
      if (isSavingListName) return;
      const updatedName = renameInput.value.trim();

      if (!updatedName || updatedName === listData.name) {
        closeRenameInput();
        return;
      }

      isSavingListName = true;
      const isUpdated = await updateListName(listData.id, updatedName);
      isSavingListName = false;

      if (isUpdated) {
        listData.name = updatedName;
        listTitle.textContent = updatedName;
        closeRenameInput();
      } else {
        alert("Failed to rename list.");
        closeRenameInput();
      }
    };

    renameInput.addEventListener("blur", saveListName);

    renameInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        await saveListName();
      } else if (event.key === "Escape") {
        renameInput.removeEventListener("blur", saveListName);
        closeRenameInput();
      }
    });
  });
}

// Creates a card DOM element, attaches click-to-open-modal, and places it above "+ Add Card"
function appendCardToList(listContainer, cardData) {
  if (!cardData || !cardData.id) return;
  const cardElement = createCardElement(cardData.name);
  cardElement.dataset.id = cardData.id;
  cardElement.addEventListener("click", () => showCardModal(cardData));
  listContainer.insertBefore(cardElement, listContainer.querySelector(".add-card-btn"));
}

// Builds a complete list column with header controls, delete button, rename handler, and add-card input
function buildListCard(listData) {
  const listContainer = createListElement(listData.name);
  boardContent.insertBefore(listContainer, addListContainer);

  const listHeader = listContainer.querySelector(".list-header");
  const deleteListButton = createDeleteListButton(listData.id, listData.name, listContainer);
  listHeader.appendChild(deleteListButton);

  enableClickableListRename(listContainer, listData);

  createAddCardInput(listContainer, listData.id, (createdCard) =>
    appendCardToList(listContainer, createdCard)
  );

  return listContainer;
}

// Sets up the "+ Add Another List" input box, submit button, and outside-click dismissal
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

  // Reveal the list name input and submit button when clicking the add-list container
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
      const createdList = await createList(listName);
      if (!createdList || !createdList.id) {
        console.error("Invalid createList response:", createdList);
        alert("Failed to create list on Trello.");
        return;
      }

      buildListCard(createdList);
      listInput.value = "";
      listInput.style.display = "none";
      createListButton.style.display = "none";
    } catch (error) {
      console.error("Error creating list:", error);
      alert(`Error creating list: ${error.message}`);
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

// Initialize UI controls and load existing Trello lists and cards on page load
document.addEventListener("DOMContentLoaded", async () => {
  initModalEvents();
  initAddListControls();

  try {
    const boardLists = await getLists();
    if (Array.isArray(boardLists)) {
      for (const listItem of boardLists) {
        const listContainer = buildListCard(listItem);
        const listCards = await getCards(listItem.id);

        if (Array.isArray(listCards)) {
          listCards.forEach((cardItem) => appendCardToList(listContainer, cardItem));
        }
      }
    }
  } catch (error) {
    console.error("Failed to load board lists:", error);
  }
});
