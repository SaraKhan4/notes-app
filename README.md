# ZenNotes 📝

ZenNotes is a modern, offline-first notes application built with pure Vanilla JavaScript. It allows users to capture their thoughts, manage tasks, and keep track of important information with a premium, glassmorphic design.

## ✨ Features

- **Offline-First**: Fully functional without an internet connection using Service Workers.
- **LocalStorage Persistence**: Your notes stay saved even after closing the browser or refreshing the page.
- **Sidebar Navigation**: Organize notes by Categories (Personal, Work, Ideas).
- **Favorites ⭐**: Mark important notes for quick access.
- **Locked Notes 🔒**: Protect sensitive notes with a passcode (Demo: `1234`).
- **CRUD Operations**: Create, view, edit, and delete notes with ease.
- **Instant Search**: Find your notes quickly with real-time search.
- **Dark Mode**: Toggle between light and dark themes (persisted).
- **Responsive Design**: Optimized for both mobile and desktop devices.
- **User Confirmation**: Safety first—deleting notes requires confirmation.

## 🛠 Tech Stack

- **HTML5**: Semantic structure.
- **CSS3**: Premium glassmorphic UI with custom animations and variables.
- **Vanilla JavaScript**: Core application logic and state management.
- **LocalStorage API**: Mandatory persistence layer.
- **Service Worker API**: Mandatory offline loading and asset caching.

## 🧠 Logic & Strategy

### LocalStorage Logic
Notes are stored as a JSON array in `localStorage`. 
- **Structure**: Each note has an `id` (timestamp), `title`, `content`, `createdAt`, and `updatedAt`.
- **Saving**: Every time a note is created, edited, or deleted, the entire array is stringified and saved back to `localStorage` under the key `zennotes_data`.
- **Retrieval**: On app initialization, the data is parsed and rendered immediately.

### Offline Strategy
The application uses a **Service Worker** (`sw.js`) to achieve offline parity:
- **Pre-caching**: On installation, the SW caches essential files: `index.html`, `style.css`, `app.js`, and Google Fonts.
- **Fetch Interception**: The SW intercepts network requests and serves cached versions if available, ensuring the app loads instantly even with "No Internet".
- **Offline Indicator**: The app monitors the `online`/`offline` window events and displays a clear visual indicator (🔴 Offline Mode) when the connection is lost.

## 🚀 How to Run Locally

1. Clone or download the repository.
2. Open `index.html` in any modern web browser.
3. No server is required, but running through a local server (like Live Server) is recommended for proper Service Worker registration.

---
*ZenNotes - Designed for focus and simplicity.*
