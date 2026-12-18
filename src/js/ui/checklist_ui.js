export function getChecklistItemTextDecoration(isComplete) {
  return isComplete ? "line-through" : "none";
}

export function setChecklistContainerVisibility(checklistContainer, hasChecklists) {
  if (!checklistContainer) return;
  checklistContainer.style.display = hasChecklists ? "flex" : "none";
}

export function getDeleteChecklistConfirmMessage() {
  return "Delete this checklist?";
}
