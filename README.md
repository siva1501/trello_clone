# Trello Clone

A lightweight, responsive Trello board clone built with vanilla HTML, CSS, and JavaScript (ES Modules), integrated with the **Trello REST API**. Manage lists, cards, checklists, and check items directly from the browser with a clean glassmorphism UI.

---

## Features

* **Board & List Management**
  * Load all lists and cards from your Trello board.
  * Create new lists inline.
  * Click any list title to rename it inline (`Enter` to save, `Escape` to cancel).
  * Archive/delete lists with a single click beside the list name.
* **Card Management**
  * Add cards to any list.
  * Open cards in a modal dialog to view and edit details.
  * Click the card title inside the modal to rename it inline.
  * Archive cards directly from the card modal.
* **Checklists & Check Items**
  * Create and delete checklists inside any card.
  * Rename checklists inline.
  * Add, edit, delete, and toggle completion state (with strikethrough) for check items.
* **Responsive Design**
  * Horizontal side-by-side scrolling layout on desktop, tablet, and mobile viewports.

---

## Project Structure

```text
trello_clone
.
├── README.md
├──.gitignore
└── src
    ├── config
    │   ├── config_example.js
    │   └── config.js
    ├── css
    │   └── styles.css
    ├── index.html
    └── js
        ├── api
        │   ├── api_delete.js
        │   ├── api_get.js
        │   ├── api_post.js
        │   └── api_put.js
        ├── app.js
        ├── dom
        │   ├── board_dom.js
        │   ├── checklist_dom.js
        │   ├── modal_dom.js
        │   └── utils.js
        └── ui
            ├── checklist_ui.js
            ├── list_ui.js
            └── modal_ui.js
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone git@gitlab.com:mountblue/39.3/sivashankara/trello_clone.git
cd trello_clone
```

### 2. Get Your Trello API Credentials

1. Visit the [Trello Power-Ups / API Key portal](https://trello.com/power-ups/admin) to get your **API Key**.
2. Generate a **Token** with read/write permissions for your account.
3. Open the Trello board you want to use and copy its **Board ID** (from the board URL or via `https://api.trello.com/1/boards/{shortLink}?fields=id`).

### 3. Configure `config.js`

Copy the example configuration file and add your own Trello credentials:

```bash
cp src/config/config_example.js src/config/config.js
```

Update `src/config/config.js`:

```javascript
export const BOARD_ID = "your_trello_board_id_here";
export const API_KEY = "your_trello_api_key_here";
export const TOKEN = "your_trello_token_here";
export const BASE_URL = "https://api.trello.com/1";
```

> **Note:** Make sure `src/config/config.js` is listed in your `.gitignore` so you never commit your personal `API_KEY` or `TOKEN` to GitLab.

### 4. Run the Application

Because the project uses ES Modules (`type="module"`), serve it over a local HTTP server instead of opening `index.html` directly via `file://`:

* **VS Code Live Server:** Right-click `src/index.html` and select **Open with Live Server**.
* **Python:**

  ```bash
  python3 -m http.server 5500
  ```

  Then open `http://127.0.0.1:5500/src/index.html` in your browser.

---

## API Modules

The Trello REST API calls are organized by HTTP method inside `src/js/api/`:

* `api_get.js` — Fetch lists, cards, checklists, and check items.
* `api_post.js` — Create lists, cards, checklists, and check items.
* `api_put.js` — Rename lists/cards/checklists/check items, toggle check item state, and archive cards.
* `api_delete.js` — Delete cards/checklists/check items and archive lists.