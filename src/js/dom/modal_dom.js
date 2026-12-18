import { getCheckLists, getCheckItems } from "../api/api_get.js";
import { createChecklist } from "../api/api_post.js";
import { updateCardName, archiveCard } from "../api/api_put.js";
import { renderCheckList } from "./checklist_dom.js";
import {
  setModalVisibility,
  setModalTitleText,
  getArchiveCardConfirmMessage,
} from "../ui/modal_ui.js";
import { setChecklistContainerVisibility } from "../ui/checklist_ui.js";

const cardModal = document.getElementById("cardModal");
const modalContent = cardModal.querySelector(".modal-content");
const modalTitle = document.getElementById("modalTitle");
const addChecklistBtn = document.getElementById("addChecklistBtn");
const archiveCardBtn = document.getElementById("deleteCardBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const checklistContainer = document.getElementById("checklistContainer");

let activeCard = null;
let titleRow = null;

function setupModalHeaderRow() {
  if (titleRow) return titleRow;

  titleRow = document.createElement("div");
  titleRow.className = "modal-title-row";

  modalContent.insertBefore(titleRow, modalTitle);
  titleRow.appendChild(modalTitle);
  titleRow.appendChild(archiveCardBtn);

  return titleRow;
}

export async function showCardModal(card) {
  setupModalHeaderRow();

  activeCard = card;
  setModalTitleText(modalTitle, card.name);
  setModalVisibility(cardModal, true);

  checklistContainer.innerHTML = "";
  setChecklistContainerVisibility(checklistContainer, false);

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
      setChecklistContainerVisibility(checklistContainer, true);
    }
  } catch (error) {
    console.error("Failed to load checklists:", error);
  }
}

function closeCardModal() {
  setModalVisibility(cardModal, false);
  activeCard = null;
}

export function initModalEvents() {
  setupModalHeaderRow();
  closeModalBtn.addEventListener("click", closeCardModal);

  archiveCardBtn.type = "button";
  archiveCardBtn.textContent = "Archive Card";
  archiveCardBtn.addEventListener("click", async () => {
    if (!activeCard) return;
    if (!confirm(getArchiveCardConfirmMessage())) return;

    try {
      const isArchived = await archiveCard(activeCard.id);
      if (isArchived) {
        const cardElement = document.querySelector(`.card[data-id="${activeCard.id}"]`);
        if (cardElement) cardElement.remove();
        closeCardModal();
      } else {
        alert("Failed to archive card.");
      }
    } catch (error) {
      console.error("Failed to archive card:", error);
      alert("Failed to archive card.");
    }
  });

  modalTitle.title = "Click to rename card";
  modalTitle.style.cursor = "pointer";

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

    const closeRenameInput = () => {
      renameCardInput.remove();
      modalTitle.style.display = "block";
    };

    const saveCardName = async () => {
      if (isSavingCardName || !activeCard) return;
      const updatedCardName = renameCardInput.value.trim();
      if (!updatedCardName || updatedCardName === activeCard.name) {
        closeRenameInput();
        return;
      }

      isSavingCardName = true;
      try {
        const isUpdated = await updateCardName(activeCard.id, updatedCardName);
        if (isUpdated) {
          activeCard.name = updatedCardName;
          modalTitle.textContent = updatedCardName;
          const cardElement = document.querySelector(`.card[data-id="${activeCard.id}"]`);
          if (cardElement) cardElement.textContent = updatedCardName;
        } else {
          alert("Failed to rename card.");
        }
      } catch (error) {
        console.error("Failed to rename card:", error);
        alert("Failed to rename card.");
      } finally {
        isSavingCardName = false;
        closeRenameInput();
      }
    };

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
