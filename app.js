/**
 * ZenNotes Application Logic
 * Pure Vanilla JS with LocalStorage
 */

class NotesApp {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('zennotes_data')) || [];
        this.currentNoteId = null;
        this.isEditing = false;
        this.currentFilter = 'all'; // all, favorites, locked, or category name

        // DOM Elements
        this.app = document.getElementById('app');
        this.sidebar = document.getElementById('sidebar');
        this.menuToggle = document.getElementById('menu-toggle');
        this.navItems = document.querySelectorAll('.nav-item');
        this.notesGrid = document.getElementById('notes-grid');
        this.emptyState = document.getElementById('empty-state');
        this.searchInput = document.getElementById('search-input');
        this.addNoteBtn = document.getElementById('add-note-btn');
        this.offlineIndicator = document.getElementById('offline-indicator');
        this.themeToggleSidebar = document.getElementById('theme-toggle-sidebar');
        this.themeIcon = this.themeToggleSidebar.querySelector('.theme-icon');

        // Modal Elements
        this.noteModal = document.getElementById('note-modal');
        this.closeModalBtn = document.getElementById('close-modal');
        this.saveNoteBtn = document.getElementById('save-note');
        this.deleteNoteBtn = document.getElementById('delete-note-modal');
        this.modalTitle = document.getElementById('note-title');
        this.modalContent = document.getElementById('note-content');
        this.modalCategory = document.getElementById('note-category');
        this.favToggle = document.getElementById('fav-toggle');
        this.lockToggle = document.getElementById('lock-toggle');
        this.modalDate = document.getElementById('note-date');
        this.modalHeaderLabel = document.getElementById('modal-title-text');

        // Confirmation Dialog
        this.confirmDialog = document.getElementById('confirm-dialog');
        this.confirmDeleteBtn = document.getElementById('confirm-delete');
        this.cancelDeleteBtn = document.getElementById('cancel-delete');

        this.init();
    }

    init() {
        // Event Listeners
        this.addNoteBtn.addEventListener('click', () => this.openModal());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.saveNoteBtn.addEventListener('click', () => this.saveNote());
        this.deleteNoteBtn.addEventListener('click', () => this.showConfirmDialog());
        this.searchInput.addEventListener('input', (e) => this.searchNotes(e.target.value));
        this.themeToggleSidebar.addEventListener('click', () => this.toggleTheme());

        // Sidebar Filters
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => this.handleFilterClick(e));
        });

        this.menuToggle.addEventListener('click', () => {
            this.sidebar.classList.toggle('open');
        });

        // Modal Toggles
        this.favToggle.addEventListener('click', () => this.favToggle.classList.toggle('active'));
        this.lockToggle.addEventListener('click', () => this.lockToggle.classList.toggle('active'));

        this.confirmDeleteBtn.addEventListener('click', () => this.deleteNote());
        this.cancelDeleteBtn.addEventListener('click', () => this.hideConfirmDialog());

        // Offline/Online detection
        window.addEventListener('online', () => this.toggleOfflineMode(false));
        window.addEventListener('offline', () => this.toggleOfflineMode(true));

        // Initial state check
        this.toggleOfflineMode(!navigator.onLine);
        this.initTheme();
        this.renderNotes();
        this.registerServiceWorker();
    }

    initTheme() {
        const darkTheme = localStorage.getItem('zennotes_theme') === 'dark';
        if (darkTheme) {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.themeIcon.textContent = '☀️';
        }
    }

    toggleTheme() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.documentElement.removeAttribute('data-theme');
            this.themeIcon.textContent = '🌙';
            localStorage.setItem('zennotes_theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.themeIcon.textContent = '☀️';
            localStorage.setItem('zennotes_theme', 'dark');
        }
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js')
                    .then(reg => console.log('SW Registered', reg))
                    .catch(err => console.error('SW Registration failed', err));
            });
        }
    }

    toggleOfflineMode(isOffline) {
        if (isOffline) {
            this.offlineIndicator.classList.remove('hidden');
        } else {
            this.offlineIndicator.classList.add('hidden');
        }
    }

    renderNotes(filteredNotes = null) {
        let notesToRender = filteredNotes || this.notes;

        // Apply Global Sidebar Filter if no search query
        if (!filteredNotes) {
            if (this.currentFilter === 'favorites') {
                notesToRender = notesToRender.filter(n => n.isFavorite);
            } else if (this.currentFilter === 'locked') {
                notesToRender = notesToRender.filter(n => n.isLocked);
            } else if (this.currentFilter !== 'all') {
                // Category filtering
                notesToRender = notesToRender.filter(n => n.category === this.currentFilter);
            }
        }

        notesToRender = notesToRender.sort((a, b) => b.updatedAt - a.updatedAt);

        this.notesGrid.innerHTML = '';

        if (notesToRender.length === 0) {
            this.emptyState.classList.remove('hidden');
        } else {
            this.emptyState.classList.add('hidden');
            notesToRender.forEach(note => {
                const noteCard = this.createNoteCard(note);
                this.notesGrid.appendChild(noteCard);
            });
        }
    }

    createNoteCard(note) {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.dataset.id = note.id;

        const dateStr = new Date(note.createdAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        card.innerHTML = `
            ${note.category && note.category !== 'Uncategorized' ? `<span class="note-category-badge">${note.category}</span>` : ''}
            <h3>
                <span>${this.escapeHTML(note.title || 'Untitled Note')}</span>
                <div class="card-badges">
                    ${note.isFavorite ? '⭐' : ''}
                    ${note.isLocked ? '🔒' : ''}
                </div>
            </h3>
            <p class="note-card-content">${note.isLocked ? '<em>Note is locked. Click to view.</em>' : this.escapeHTML(note.content)}</p>
            <div class="note-card-footer">
                <span>${dateStr}</span>
            </div>
        `;

        card.addEventListener('click', () => this.openModal(note));
        return card;
    }

    openModal(note = null) {
        if (note) {
            // Check if locked
            if (note.isLocked) {
                const pass = prompt('This note is locked. Enter password to view:');
                if (pass !== '1234') { // Default demo password
                    alert('Incorrect password.');
                    return;
                }
            }

            this.isEditing = true;
            this.currentNoteId = note.id;
            this.modalTitle.value = note.title;
            this.modalContent.value = note.content;
            this.modalCategory.value = note.category || 'Uncategorized';

            if (note.isFavorite) this.favToggle.classList.add('active');
            else this.favToggle.classList.remove('active');

            if (note.isLocked) this.lockToggle.classList.add('active');
            else this.lockToggle.classList.remove('active');

            this.modalDate.textContent = `Last modified: ${new Date(note.updatedAt).toLocaleString()}`;
            this.modalHeaderLabel.textContent = 'Edit Note';
            this.deleteNoteBtn.classList.remove('hidden');
        } else {
            this.isEditing = false;
            this.currentNoteId = null;
            this.modalTitle.value = '';
            this.modalContent.value = '';
            this.modalCategory.value = 'Uncategorized';
            this.favToggle.classList.remove('active');
            this.lockToggle.classList.remove('active');
            this.modalDate.textContent = new Date().toLocaleDateString();
            this.modalHeaderLabel.textContent = 'Create Note';
            this.deleteNoteBtn.classList.add('hidden');
        }

        this.noteModal.classList.remove('hidden');
        this.modalTitle.focus();
    }

    closeModal() {
        this.noteModal.classList.add('hidden');
        this.currentNoteId = null;
    }

    saveNote() {
        const title = this.modalTitle.value.trim();
        const content = this.modalContent.value.trim();
        const category = this.modalCategory.value;
        const isFavorite = this.favToggle.classList.contains('active');
        const isLocked = this.lockToggle.classList.contains('active');

        if (!title && !content) {
            alert('Please add some content to your note.');
            return;
        }

        const timestamp = Date.now();

        if (this.isEditing) {
            const index = this.notes.findIndex(n => n.id === this.currentNoteId);
            if (index !== -1) {
                this.notes[index] = {
                    ...this.notes[index],
                    title: title || 'Untitled Note',
                    content,
                    category,
                    isFavorite,
                    isLocked,
                    updatedAt: timestamp
                };
            }
        } else {
            const newNote = {
                id: timestamp,
                title: title || 'Untitled Note',
                content,
                category,
                isFavorite,
                isLocked,
                createdAt: timestamp,
                updatedAt: timestamp
            };
            this.notes.push(newNote);
        }

        this.persistData();
        this.renderNotes();
        this.closeModal();
    }

    showConfirmDialog() {
        this.confirmDialog.classList.remove('hidden');
    }

    hideConfirmDialog() {
        this.confirmDialog.classList.add('hidden');
    }

    deleteNote() {
        if (this.currentNoteId) {
            this.notes = this.notes.filter(n => n.id !== this.currentNoteId);
            this.persistData();
            this.renderNotes();
            this.hideConfirmDialog();
            this.closeModal();
        }
    }

    persistData() {
        localStorage.setItem('zennotes_data', JSON.stringify(this.notes));
    }

    searchNotes(query) {
        const lowerQuery = query.toLowerCase();
        const filtered = this.notes.filter(note =>
            (note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery)) &&
            !note.isLocked // Hide locked notes content from search for privacy
        );
        this.renderNotes(filtered);
    }

    handleFilterClick(e) {
        const item = e.currentTarget;
        const filter = item.dataset.filter || item.dataset.category;

        this.navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');

        this.currentFilter = filter;
        this.searchInput.value = ''; // Clear search when changing filter
        this.renderNotes();

        // Auto-close sidebar on mobile
        if (window.innerWidth <= 900) {
            this.sidebar.classList.remove('open');
        }
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    new NotesApp();
});
