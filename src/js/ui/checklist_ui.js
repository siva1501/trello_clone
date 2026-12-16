import { deleteChecklist, deleteCheckItem } from "../api/api_delete.js";
import { addCheckItem } from "../api/api_post.js";
import { updateCheckItemState } from "../api/api_put.js";

export function renderCheckList(checkList, items = [], activeCardId, checklistContainer) {
  const checklistElement = document.createElement("div");
  checklistElement.className = "checklist";
  checklistElement.style.flexShrink = "0";

  const titleRow = document.createElement("div");
  titleRow.className = "checklist-title-row";

  const title = document.createElement("h4");
  title.className = "check-list-name";
  title.textContent = checkList.name;

  const deleteChecklistButton = document.createElement("button");
  deleteChecklistButton.type = "button";
  deleteChecklistButton.textContent = "🗑️";
  deleteChecklistButton.className = "delete-checklist-btn";

  deleteChecklistButton.addEventListener("click", async () => {
    const confirmed = confirm("Delete this checklist?");
    if (!confirmed) return;

    const isDeleted = await deleteChecklist(checkList.id);
    if (isDeleted) checklistElement.remove();
    else alert("Failed to delete checklist.");
  });

  titleRow.appendChild(title);
  titleRow.appendChild(deleteChecklistButton);
  checklistElement.appendChild(titleRow);

  const itemList = document.createElement("ul");
  checklistElement.appendChild(itemList);

  items.forEach((item) => {
    itemList.appendChild(createCheckItemElement(item, activeCardId));
  });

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

  async function handleAddCheckItem() {
    const itemText = itemInput.value.trim();
    if (!itemText) return;

    try {
      const item = await addCheckItem(checkList.id, itemText);
      if (!item || !item.id) {
        console.error("Invalid addCheckItem response:", item);
        alert("Failed to add check item on Trello.");
        return;
      }

      itemList.appendChild(createCheckItemElement(item, activeCardId));
      itemInput.value = "";
      checklistContainer.scrollTop = checklistContainer.scrollHeight;
    } catch (error) {
      console.error("Error adding check item:", error);
      alert("Error adding check item. Check the console for details.");
    }
  }

  addItemButton.addEventListener("click", handleAddCheckItem);
  itemInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") handleAddCheckItem();
  });

  const deleteCheckedButton = document.createElement("button");
  deleteCheckedButton.type = "button";
  deleteCheckedButton.textContent = "Delete Checked Items";
  deleteCheckedButton.className = "delete-checked-btn";
  checklistElement.appendChild(deleteCheckedButton);

  deleteCheckedButton.addEventListener("click", async () => {
    const checkboxes = checklistElement.querySelectorAll("li input[type='checkbox']");

    for (const checkbox of checkboxes) {
      if (checkbox.checked) {
        const listItem = checkbox.closest("li");
        const checkItemId = checkbox.dataset.id;

        const isDeleted = await deleteCheckItem(activeCardId, checkItemId);
        if (isDeleted) listItem.remove();
      }
    }
  });

  checklistContainer.appendChild(checklistElement);
  checklistContainer.style.display = "flex";
}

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
  label.style.cursor = "pointer";
  if (checkbox.checked) label.style.textDecoration = "line-through";

  label.addEventListener("click", () => {
    checkbox.checked = !checkbox.checked;
    checkbox.dispatchEvent(new Event("change"));
  });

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

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Del";
  deleteButton.className = "delete-checkitem-btn";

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
