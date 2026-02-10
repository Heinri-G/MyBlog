// MyBlog — Editor Page JS
(function () {
    'use strict';

    // --- Get post ID from URL (if editing) ---
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('id');
    const isEditing = !!postId;

    // --- DOM Elements ---
    const heading = document.getElementById('editor-heading');
    const titleInput = document.getElementById('post-title-input');
    const saveBtn = document.getElementById('save-btn');

    // Update heading
    if (isEditing) {
        heading.textContent = 'Edit Post';
        document.title = 'Edit Post — MyBlog';
    }

    // --- Initialize Quill ---
    const quill = new Quill('#quill-editor', {
        theme: 'snow',
        placeholder: 'Start writing your thoughts...',
        modules: {
            toolbar: [
                [{ header: [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ list: 'ordered' }, { list: 'bullet' }],
                ['blockquote', 'code-block'],
                ['link'],
                ['clean'],
            ],
        },
    });

    // --- Toast ---
    function showToast(message, type) {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast toast-' + type;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(function () {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            toast.style.transition = 'all 300ms ease';
            setTimeout(function () { toast.remove(); }, 300);
        }, 3000);
    }

    // --- Load existing post for editing ---
    async function loadExistingPost() {
        if (!isEditing) return;

        try {
            const res = await fetch('/api/posts/' + postId);
            if (!res.ok) throw new Error('Not found');
            const post = await res.json();

            titleInput.value = post.title;

            // Set Quill content from HTML
            const delta = quill.clipboard.convert({ html: post.content });
            quill.setContents(delta);
        } catch (err) {
            console.error(err);
            showToast('Failed to load post', 'error');
        }
    }

    // --- Save Post ---
    async function savePost() {
        const title = titleInput.value.trim();
        const content = quill.root.innerHTML;

        if (!title) {
            showToast('Please enter a title', 'error');
            titleInput.focus();
            return;
        }

        // Check if content is just empty Quill default
        const textContent = quill.getText().trim();
        if (!textContent) {
            showToast('Please write some content', 'error');
            quill.focus();
            return;
        }

        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';

        try {
            const url = isEditing ? '/api/posts/' + postId : '/api/posts';
            const method = isEditing ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Save failed');
            }

            showToast(isEditing ? 'Post updated!' : 'Post created!', 'success');
            setTimeout(function () {
                window.location.href = '/';
            }, 800);
        } catch (err) {
            console.error(err);
            showToast(err.message || 'Failed to save post', 'error');
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<span class="btn-icon">💾</span> Save Post';
        }
    }

    // --- Event Listeners ---
    saveBtn.addEventListener('click', savePost);

    // Ctrl+S / Cmd+S shortcut
    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            savePost();
        }
    });

    // --- Init ---
    loadExistingPost();
})();
