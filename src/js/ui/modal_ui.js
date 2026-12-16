import { getCheckLists, getCheckItems } from "../api/api_get.js";
import { deleteCard } from "../api/api_delete.js";
import { createChecklist } from "../api/api_post.js";
import { updateCardName } from "../api/api_put.js";
import { renderCheckList } from "./checklist_ui.js";

const cardModal = document.getElementById("cardModal");
const modalContent = cardModal.querySelector(".modal-content");
const modalTitle = document.getElementById("modalTitle");
const addChecklistBtn = document.getElementById("addChecklistBtn");
const deleteCardBtn = document.getElementById("deleteCardBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const checklistContainer = document.getElementById("checklistContainer");

let activeCardId = null;

export async function showCardModal(card) {
  activeCardId = card.id;
  modalTitle.textContent = card.name;
  modalTitle.style.display = "block";
  cardModal.style.display = "flex";

  checklistContainer.innerHTML = "";

  try {
    const checklists = await getCheckLists(card.id);
    if (Array.isArray(checklists)) {
      for (const checklist of checklists) {
        const items = await getCheckItems(checklist.id);
        renderCheckList(
          checklist,
          Array.isArray(items) ? items : [],
          activeCardId,
          checklistContainer
        );
      }
    }
  } catch (error) {
    console.error("Failed to load checklists:", error);
  }

  checklistContainer.style.display = "flex";
}

function closeCardModal() {
  cardModal.style.display = "none";
  activeCardId = null;
}

export function initModalEvents() {
  closeModalBtn.addEventListener("click", closeCardModal);

  deleteCardBtn.addEventListener("click", async () => {
    if (!activeCardId || activeCardId === "local") return;
    if (confirm("Are you sure you want to delete this card?")) {
      const isDeleted = await deleteCard(activeCardId);
      if (isDeleted) {
        const cardElement = document.querySelector(`.card[data-id="${activeCardId}"]`);
        if (cardElement) cardElement.remove();
        closeCardModal();
      } else {
        alert("Failed to delete card.");
      }
    }
  });

  const renameCardBtn = document.createElement("button");
  renameCardBtn.type = "button";
  renameCardBtn.className = "rename-card-btn";
  renameCardBtn.textContent = "✏️ Rename Card";
  modalContent.insertBefore(renameCardBtn, checklistContainer);

  renameCardBtn.addEventListener("click", () => {
    const existingInput = modalContent.querySelector(".rename-card-input");
    if (existingInput) {
      existingInput.remove();
      modalTitle.style.display = "block";
      return;
    }
    modalTitle.style.display = "none";

    const renameCardInput = document.createElement("input");
    renameCardInput.className = "rename-card-input";
    renameCardInput.type = "text";
    renameCardInput.placeholder = "New Card Name...";
    modalContent.insertBefore(renameCardInput, renameCardBtn);
    renameCardInput.focus();

    renameCardInput.addEventListener("blur", () => {
      renameCardInput.remove();
      modalTitle.style.display = "block";
    });

    renameCardInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter" && renameCardInput.value.trim() !== "") {
        const updatedCardName = renameCardInput.value.trim();
        const isUpdated = await updateCardName(activeCardId, updatedCardName);
        if (isUpdated) {
          modalTitle.textContent = updatedCardName;
          const cardElement = document.querySelector(`.card[data-id="${activeCardId}"]`);
          if (cardElement) cardElement.textContent = updatedCardName;
          renameCardInput.remove();
          modalTitle.style.display = "block";
        } else {
          alert("Failed to rename card");
        }
      } else if (event.key === "Escape") {
        renameCardInput.remove();
        modalTitle.style.display = "block";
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

    checklistInput.addEventListener("blur", () => {
      checklistInput.remove();
    });

    checklistInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter" && checklistInput.value.trim() !== "") {
        try {
          const checklist = await createChecklist(
            activeCardId,
            checklistInput.value.trim()
          );
          if (!checklist || !checklist.id) {
            alert("Failed to create checklist.");
            return;
          }
          renderCheckList(checklist, [], activeCardId, checklistContainer);
          checklistInput.remove();
        } catch (error) {
          console.error("Create checklist error:", error);
          alert("Error creating checklist.");
        }
      } else if (event.key === "Escape") {
        checklistInput.remove();
      }
    });
  });
}
