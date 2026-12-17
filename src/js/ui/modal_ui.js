import { getCheckLists, getCheckItems } from "../api/api_get.js";
import { createChecklist } from "../api/api_post.js";
import { updateCardName, archiveCard } from "../api/api_put.js";
import { renderCheckList } from "./checklist_ui.js";

// Modal container and key elements inside the card detail dialog
const cardModal = document.getElementById("cardModal");
const modalContent = cardModal.querySelector(".modal-content");
const modalTitle = document.getElementById("modalTitle");
const addChecklistBtn = document.getElementById("addChecklistBtn");
const archiveCardBtn = document.getElementById("deleteCardBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const checklistContainer = document.getElementById("checklistContainer");

// Tracks the card currently open in the modal and the header wrapper row
let activeCard = null;
let titleRow = null;

// Groups the card title and Archive Card button into a single header row once
function setupModalHeaderRow() {
  if (titleRow) return titleRow;

  titleRow = document.createElement("div");
  titleRow.className = "modal-title-row";

  modalContent.insertBefore(titleRow, modalTitle);
  titleRow.appendChild(modalTitle);
  titleRow.appendChild(archiveCardBtn);

  return titleRow;
}

// Opens the modal for a selected card and fetches/renders its checklists and items
export async function showCardModal(card) {
  setupModalHeaderRow();

  activeCard = card;
  modalTitle.textContent = card.name;
  modalTitle.style.display = "block";
  cardModal.style.display = "flex";

  // Reset checklist area before loading checklists for the active card
  checklistContainer.innerHTML = "";
  checklistContainer.style.display = "none";

  try {
    const checklists = await getCheckLists(card.id);
    if (Array.isArray(checklists) && checklists.length > 0) {
      for (const checklist of checklists) {
        const items = await getCheckItems(checklist.id);
        renderCheckList(
          checklist,
          Array.isArray(items) ? items : [],
          activeCard.id,
          checklistContainer
        );
      }
      checklistContainer.style.display = "flex";
    }
  } catch (error) {
    console.error("Failed to load checklists:", error);
  }
}

// Hides the card modal and clears the active card reference
function closeCardModal() {
  cardModal.style.display = "none";
  activeCard = null;
}

// Attaches modal controls for closing, archiving, inline renaming, and creating checklists
export function initModalEvents() {
  setupModalHeaderRow();
  closeModalBtn.addEventListener("click", closeCardModal);

  // Archive the current card on Trello and remove it from the board view
  archiveCardBtn.type = "button";
  archiveCardBtn.textContent = "Archive Card";
  archiveCardBtn.addEventListener("click", async () => {
    if (!activeCard) return;
    if (confirm("Are you sure you want to archive this card?")) {
      const isArchived = await archiveCard(activeCard.id);
      if (isArchived) {
        const cardElement = document.querySelector(`.card[data-id="${activeCard.id}"]`);
        if (cardElement) cardElement.remove();
        closeCardModal();
      } else {
        alert("Failed to archive card.");
      }
    }
  });

  modalTitle.title = "Click to rename card";
  modalTitle.style.cursor = "pointer";

  // Switch the modal title into an inline input when clicked
  modalTitle.addEventListener("click", () => {
    if (!activeCard || titleRow.querySelector(".rename-card-input")) return;

    modalTitle.style.display = "none";

    const renameCardInput = document.createElement("input");
    renameCardInput.className = "rename-card-input";
    renameCardInput.type = "text";
    renameCardInput.value = activeCard.name;
    renameCardInput.placeholder = "New Card Name...";
    titleRow.insertBefore(renameCardInput, archiveCardBtn);
    renameCardInput.focus();
    renameCardInput.select();

    let isSavingCardName = false;

    // Restore modal title visibility and remove the rename input
    const closeRenameInput = () => {
      renameCardInput.remove();
      modalTitle.style.display = "block";
    };

    // Persist the new card name to Trello and update both modal and board card text
    const saveCardName = async () => {
      if (isSavingCardName || !activeCard) return;
      const updatedCardName = renameCardInput.value.trim();
      if (!updatedCardName || updatedCardName === activeCard.name) {
        closeRenameInput();
        return;
      }

      isSavingCardName = true;
      const isUpdated = await updateCardName(activeCard.id, updatedCardName);
      isSavingCardName = false;

      if (isUpdated) {
        activeCard.name = updatedCardName;
        modalTitle.textContent = updatedCardName;
        const cardElement = document.querySelector(`.card[data-id="${activeCard.id}"]`);
        if (cardElement) cardElement.textContent = updatedCardName;
        closeRenameInput();
      } else {
        alert("Failed to rename card.");
        closeRenameInput();
      }
    };

    // Save on blur, submit on Enter, or cancel on Escape
    renameCardInput.addEventListener("blur", saveCardName);

    renameCardInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        await saveCardName();
      } else if (event.key === "Escape") {
        renameCardInput.removeEventListener("blur", saveCardName);
        closeRenameInput();
      }
    });
  });

  // Toggle an inline input to create a new checklist on the active card
  addChecklistBtn.addEventListener("click", () => {
    const existingInput = modalContent.querySelector(".check-list-input");
    if (existingInput) {
      existingInput.remove();
      return;
    }

    const checklistInput = document.createElement("input");
    checklistInput.className = "check-list-input";
    checklistInput.type = "text";
    checklistInput.placeholder = "Enter Checklist Name...";
    modalContent.insertBefore(checklistInput, addChecklistBtn);
    checklistInput.focus();

    checklistInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter" && checklistInput.value.trim() !== "") {
        event.preventDefault();
        if (!activeCard) {
          alert("Card ID is missing. Close and reopen the card.");
          return;
        }
        try {
          const checklist = await createChecklist(
            activeCard.id,
            checklistInput.value.trim()
          );
          if (!checklist || !checklist.id) {
            alert("Failed to create checklist.");
            return;
          }
          renderCheckList(checklist, [], activeCard.id, checklistContainer);
          checklistInput.remove();
        } catch (error) {
          console.error("Create checklist error:", error);
          alert(`Error creating checklist: ${error.message}`);
        }
      } else if (event.key === "Escape") {
        checklistInput.remove();
      }
    });
  });
}
