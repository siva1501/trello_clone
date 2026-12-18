import { initModalEvents } from "./dom/modal_ui.js";
import { initAddListControls, loadBoard } from "./dom/list_ui.js";

document.addEventListener("DOMContentLoaded", async () => {
  initModalEvents();
  initAddListControls();
  await loadBoard();
});
