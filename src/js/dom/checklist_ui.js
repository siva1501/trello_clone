import { deleteChecklist, deleteCheckItem } from "../api/api_delete.js";
import { addCheckItem } from "../api/api_post.js";
import {
  updateChecklistName,
  updateCheckItemState,
  updateCheckItemName,
} from "../api/api_put.js";

// Renders a checklist block with inline rename, checklist deletion, existing items, and add-item controls
export function renderCheckList(checkList, items = [], activeCardId, checklistContainer) {
  const checklistElement = document.createElement("div");
  checklistElement.className = "checklist";
  checklistElement.style.flexShrink = "0";

  // Header row containing the checklist title and delete button
  const titleRow = document.createElement("div");
  titleRow.className = "checklist-title-row";

  const title = document.createElement("h4");
  title.className = "check-list-name";
  title.textContent = checkList.name;
  title.title = "Click to rename checklist";

  const deleteChecklistButton = document.createElement("button");
  deleteChecklistButton.type = "button";
  deleteChecklistButton.textContent = "Delete";
  deleteChecklistButton.className = "delete-checklist-btn";
  deleteChecklistButton.title = "Delete checklist";

  // Switch the checklist heading to an inline input when clicked
  title.addEventListener("click", () => {
    if (titleRow.querySelector(".rename-checklist-input")) return;

    title.style.display = "none";
    const renameInput = document.createElement("input");
    renameInput.type = "text";
    renameInput.className = "rename-checklist-input";
    renameInput.value = title.textContent;
    titleRow.insertBefore(renameInput, deleteChecklistButton);
    renameInput.focus();
    renameInput.select();

    let isSaving = false;

    // Restore the checklist title and remove the rename input
    const closeRenameInput = () => {
      renameInput.remove();
      title.style.display = "block";
    };

    // Save the updated checklist name to Trello and update the UI
    const saveChecklistName = async () => {
      if (isSaving) return;
      const updatedName = renameInput.value.trim();
      if (!updatedName || updatedName === checkList.name) {
        closeRenameInput();
        return;
      }

      isSaving = true;
      const isUpdated = await updateChecklistName(checkList.id, updatedName);
      isSaving = false;

      if (isUpdated) {
        title.textContent = updatedName;
        checkList.name = updatedName;
        closeRenameInput();
      } else {
        alert("Failed to rename checklist.");
        closeRenameInput();
      }
    };

    renameInput.addEventListener("blur", saveChecklistName);

    // Submit on Enter or cancel without saving on Escape
    renameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        saveChecklistName();
      } else if (event.key === "Escape") {
        renameInput.removeEventListener("blur", saveChecklistName);
        closeRenameInput();
      }
    });
  });

  // Confirm and delete the checklist on Trello, hiding the container if empty
  deleteChecklistButton.addEventListener("click", async () => {
    const confirmed = confirm("Delete this checklist?");
    if (!confirmed) return;

    const isDeleted = await deleteChecklist(checkList.id);
    if (isDeleted) {
      checklistElement.remove();
      if (checklistContainer.children.length === 0) {
        checklistContainer.style.display = "none";
      }
    } else {
      alert("Failed to delete checklist.");
    }
  });

  titleRow.appendChild(title);
  titleRow.appendChild(deleteChecklistButton);
  checklistElement.appendChild(titleRow);

  // Render all initial checkitems inside the checklist
  const itemList = document.createElement("ul");
  checklistElement.appendChild(itemList);

  items.forEach((item) => {
    itemList.appendChild(createCheckItemElement(item, activeCardId));
  });

  // Input and button for adding a new checkitem to this checklist
  const itemInput = document.createElement("input");
  itemInput.type = "text";
  itemInput.placeholder = "Add check item...";
  itemInput.className = "checklist-input-field";
  checklistElement.appendChild(itemInput);

  const addItemButton = document.createElement("button");
  addItemButton.type = "button";
  addItemButton.textContent = "Add CheckItem";
  addItemButton.className = "add-checkitem-btn";
  checklistElement.appendChild(addItemButton);

  // Send the new checkitem to Trello, append it to the list, and scroll down
  async function handleAddCheckItem() {
    const itemText = itemInput.value.trim();
    if (!itemText) return;

    try {
      const createdItem = await addCheckItem(checkList.id, itemText);
      if (!createdItem || !createdItem.id) {
        console.error("Invalid addCheckItem response:", createdItem);
        alert("Failed to add check item on Trello.");
        return;
      }

      itemList.appendChild(createCheckItemElement(createdItem, activeCardId));
      itemInput.value = "";
      checklistContainer.scrollTop = checklistContainer.scrollHeight;
    } catch (error) {
      console.error("Error adding check item:", error);
      alert(`Error adding check item: ${error.message}`);
    }
  }

  addItemButton.addEventListener("click", handleAddCheckItem);
  itemInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") handleAddCheckItem();
  });

  checklistContainer.appendChild(checklistElement);
  checklistContainer.style.display = "flex";
}

// Builds a single checkitem row with completion toggle, inline text edit, and delete action
function createCheckItemElement(item, activeCardId) {
  const listItem = document.createElement("li");
  listItem.style.listStyle = "none";

  const checkbox = document.createElement("input");
  checkbox.className = "check-box";
  checkbox.type = "checkbox";
  checkbox.checked = item.state === "complete";
  checkbox.dataset.id = item.id;

  const label = document.createElement("span");
  label.textContent = item.name;
  label.title = "Click to edit item";
  if (checkbox.checked) label.style.textDecoration = "line-through";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.className = "delete-checkitem-btn";

  // Toggle strikethrough styling and sync item completion state with Trello
  checkbox.addEventListener("change", async () => {
    const newState = checkbox.checked ? "complete" : "incomplete";
    label.style.textDecoration = checkbox.checked ? "line-through" : "none";

    const isUpdated = await updateCheckItemState(activeCardId, item.id, newState);
    if (!isUpdated) {
      checkbox.checked = !checkbox.checked;
      label.style.textDecoration = checkbox.checked ? "line-through" : "none";
      alert("Failed to update check item state.");
    }
  });

  // Replace item text with an inline input when the label is clicked
  label.addEventListener("click", () => {
    if (listItem.querySelector(".edit-checkitem-input")) return;

    label.style.display = "none";
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-checkitem-input";
    editInput.value = label.textContent;
    listItem.insertBefore(editInput, deleteButton);
    editInput.focus();
    editInput.select();

    let isSaving = false;

    // Restore item label visibility and remove the edit input
    const closeEditInput = () => {
      editInput.remove();
      label.style.display = "inline";
    };

    // Save the edited checkitem name to Trello and update the label text
    const saveItemName = async () => {
      if (isSaving) return;
      const updatedText = editInput.value.trim();
      if (!updatedText || updatedText === item.name) {
        closeEditInput();
        return;
      }

      isSaving = true;
      const isUpdated = await updateCheckItemName(activeCardId, item.id, updatedText);
      isSaving = false;

      if (isUpdated) {
        label.textContent = updatedText;
        item.name = updatedText;
        closeEditInput();
      } else {
        alert("Failed to update check item text.");
        closeEditInput();
      }
    };

    editInput.addEventListener("blur", saveItemName);

    // Save on Enter or cancel without saving on Escape
    editInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        saveItemName();
      } else if (event.key === "Escape") {
        editInput.removeEventListener("blur", saveItemName);
        closeEditInput();
      }
    });
  });

  // Delete the checkitem on Trello and remove its list item from the DOM
  deleteButton.addEventListener("click", async () => {
    const isDeleted = await deleteCheckItem(activeCardId, item.id);
    if (isDeleted) listItem.remove();
    else alert("Failed to delete item.");
  });

  listItem.appendChild(checkbox);
  listItem.appendChild(label);
  listItem.appendChild(deleteButton);
  return listItem;
}
