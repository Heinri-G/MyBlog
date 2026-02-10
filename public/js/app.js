// MyBlog — Main Application JS
(function () {
    'use strict';

    // --- DOM Elements ---
    const postListView = document.getElementById('post-list-view');
    const postView = document.getElementById('post-view');
    const postsContainer = document.getElementById('posts-container');
    const emptyState = document.getElementById('empty-state');
    const backBtn = document.getElementById('back-btn');
    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-btn');
    const postTitle = document.getElementById('post-title');
    const postDate = document.getElementById('post-date');
    const postUpdated = document.getElementById('post-updated');
    const postContent = document.getElementById('post-content');
    const deleteModal = document.getElementById('delete-modal');
    const deleteCancel = document.getElementById('delete-cancel');
    const deleteConfirm = document.getElementById('delete-confirm');

    let currentPostId = null;

    // --- Utility ---
    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    }

    function stripHtml(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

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

    // --- Views ---
    function showListView() {
        postListView.style.display = '';
        postView.style.display = 'none';
        currentPostId = null;
        window.history.pushState({}, '', '/');
        loadPosts();
    }

    function showPostView(post) {
        postListView.style.display = 'none';
        postView.style.display = '';
        currentPostId = post.id;

        postTitle.textContent = post.title;
        postDate.textContent = formatDate(post.created_at);

        if (post.updated_at && post.updated_at !== post.created_at) {
            postUpdated.textContent = '(edited ' + formatDate(post.updated_at) + ')';
            postUpdated.style.display = '';
        } else {
            postUpdated.style.display = 'none';
        }

        postContent.innerHTML = post.content;
        editBtn.href = '/editor.html?id=' + post.id;
    }

    // --- API ---
    async function loadPosts() {
        try {
            const res = await fetch('/api/posts');
            if (!res.ok) throw new Error('Failed to load');
            const posts = await res.json();

            if (posts.length === 0) {
                postsContainer.style.display = 'none';
                emptyState.style.display = '';
                return;
            }

            postsContainer.style.display = '';
            emptyState.style.display = 'none';

            postsContainer.innerHTML = posts.map(function (p) {
                const snippet = stripHtml(p.snippet || '').substring(0, 180);
                return (
                    '<div class="post-card" data-id="' + p.id + '">' +
                    '<h3 class="post-card-title">' + escapeHtml(p.title) + '</h3>' +
                    '<p class="post-card-snippet">' + escapeHtml(snippet) + (snippet.length >= 180 ? '…' : '') + '</p>' +
                    '<div class="post-card-meta">' + formatDate(p.created_at) + '</div>' +
                    '</div>'
                );
            }).join('');

            // Attach click listeners
            postsContainer.querySelectorAll('.post-card').forEach(function (card) {
                card.addEventListener('click', function () {
                    loadPost(card.dataset.id);
                });
            });
        } catch (err) {
            console.error(err);
            showToast('Failed to load posts', 'error');
        }
    }

    async function loadPost(id) {
        try {
            const res = await fetch('/api/posts/' + id);
            if (!res.ok) throw new Error('Not found');
            const post = await res.json();
            showPostView(post);
        } catch (err) {
            console.error(err);
            showToast('Failed to load post', 'error');
        }
    }

    async function deletePost(id) {
        try {
            const res = await fetch('/api/posts/' + id, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            showToast('Post deleted', 'success');
            showListView();
        } catch (err) {
            console.error(err);
            showToast('Failed to delete post', 'error');
        }
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    // --- Event Listeners ---
    backBtn.addEventListener('click', function () {
        showListView();
    });

    deleteBtn.addEventListener('click', function () {
        deleteModal.style.display = '';
    });

    deleteCancel.addEventListener('click', function () {
        deleteModal.style.display = 'none';
    });

    deleteModal.querySelector('.modal-backdrop').addEventListener('click', function () {
        deleteModal.style.display = 'none';
    });

    deleteConfirm.addEventListener('click', function () {
        deleteModal.style.display = 'none';
        if (currentPostId) {
            deletePost(currentPostId);
        }
    });

    // Handle browser back button
    window.addEventListener('popstate', function () {
        showListView();
    });

    // --- Init ---
    loadPosts();
})();
