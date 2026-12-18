export function setModalVisibility(cardModalElement, isVisible) {
  if (!cardModalElement) return;
  cardModalElement.style.display = isVisible ? "flex" : "none";
}

export function setModalTitleText(modalTitleElement, cardTitle) {
  if (!modalTitleElement) return;
  modalTitleElement.textContent = (cardTitle || "").trim() || "Untitled Card";
  modalTitleElement.style.display = "block";
}

export function getArchiveCardConfirmMessage() {
  return "Are you sure you want to archive this card?";
}
