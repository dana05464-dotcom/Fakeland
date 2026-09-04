const API_URL = '/api';

function getImageUrl(image) {
    if (!image) return '';
    if (image.startsWith('http://') || image.startsWith('https://')) {
        return image;
    }
    return `/uploads/${image}`;
}

let currentUser = null;
let currentPage = 'home';
let isDarkMode = localStorage.getItem('darkMode') === 'true';

// ==================== ТЕМА ====================
function toggleTheme() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    applyTheme();
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.textContent = isDarkMode ? '☀️' : '🌙';
    });
}

function applyTheme() {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.textContent = isDarkMode ? '☀️' : '🌙';
    });
}

// ==================== API ====================
const API = {
    async register(data) {
        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async login(data) {
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async getPosts(userId = null) {
        try {
            let url = `${API_URL}/posts`;
            const params = new URLSearchParams();
            if (userId) params.append('user_id', userId);
            if (currentUser) params.append('current_user_id', currentUser.id);
            if (params.toString()) url += '?' + params.toString();
            const res = await fetch(url);
            return await res.json();
        } catch (error) {
            console.error('❌ Ошибка получения постов:', error);
            return [];
        }
    },

    async createPost(formData) {
        try {
            const res = await fetch(`${API_URL}/posts`, {
                method: 'POST',
                body: formData
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async updatePost(postId, caption) {
        try {
            const res = await fetch(`${API_URL}/posts/${postId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ caption })
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async updatePostImage(postId, formData) {
        try {
            const res = await fetch(`${API_URL}/posts/${postId}/image`, {
                method: 'PUT',
                body: formData
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async updateProfilePhoto(userId, formData) {
        try {
            const res = await fetch(`${API_URL}/user/${userId}/photo`, {
                method: 'PUT',
                body: formData
            });
            return await res.json();
        } catch (error) {
            console.error('❌ Ошибка обновления фото:', error);
            return { error: 'Network error' };
        }
    },

    async like(data) {
        try {
            const res = await fetch(`${API_URL}/like`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async comment(data) {
        try {
            console.log('📤 Отправка комментария:', data);
            const res = await fetch(`${API_URL}/comment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            console.log('📥 Ответ комментария:', result);
            return result;
        } catch (error) {
            console.error('❌ Ошибка комментария:', error);
            return { error: 'Network error' };
        }
    },

    async updateComment(commentId, comment) {
        try {
            const res = await fetch(`${API_URL}/comments/${commentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ comment })
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async getComments(postId) {
        try {
            const res = await fetch(`${API_URL}/comments/${postId}`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async follow(data) {
        try {
            const res = await fetch(`${API_URL}/follow`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async getUser(id) {
    try {
        const res = await fetch(`${API_URL}/user/${id}`, {
            cache: 'no-store'
        });
        return await res.json();
    } catch (error) {
        console.error('❌ Ошибка получения пользователя:', error);
        return null;
    }
},

    async search(query) {
        try {
            const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async getUsers() {
        try {
            const res = await fetch(`${API_URL}/users`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async getAdminList() {
        try {
            const res = await fetch(`${API_URL}/admin-list`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async makeAdmin(data) {
        try {
            const res = await fetch(`${API_URL}/make-admin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async removeAdmin(data) {
        try {
            const res = await fetch(`${API_URL}/remove-admin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async getAllComments() {
        try {
            const res = await fetch(`${API_URL}/all-comments`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async getNotifications(userId) {
        try {
            const res = await fetch(`${API_URL}/notifications/${userId}`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async getUnreadCount(userId) {
        try {
            const res = await fetch(`${API_URL}/notifications/unread/${userId}`);
            return await res.json();
        } catch (error) {
            return { count: 0 };
        }
    },

    async sendMessage(data) {
        try {
            const res = await fetch(`${API_URL}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async getMessages(user1, user2) {
        try {
            const res = await fetch(`${API_URL}/messages/${user1}/${user2}`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async getChats(userId) {
        try {
            const res = await fetch(`${API_URL}/chats/${userId}`);
            return await res.json();
        } catch (error) {
            return [];
        }
    },

    async deleteUser(id) {
        try {
            const res = await fetch(`${API_URL}/user/${id}`, { method: 'DELETE' });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async deletePost(id) {
        try {
            const res = await fetch(`${API_URL}/post/${id}`, { method: 'DELETE' });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async deleteComment(id) {
        try {
            const res = await fetch(`${API_URL}/comment/${id}`, { method: 'DELETE' });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async updateUser(id, data) {
        try {
            const headers = { 'Content-Type': 'application/json' };
            if (currentUser && currentUser.is_admin) {
                headers['x-admin'] = 'true';
            }
            
            const res = await fetch(`${API_URL}/user/${id}`, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify(data)
            });
            const result = await res.json();
            console.log('📥 updateUser ответ:', result);
            return result;
        } catch (error) {
            console.error('❌ Ошибка updateUser:', error);
            return { error: 'Network error' };
        }
    },

    async deleteAllPosts(admin_id) {
        try {
            const res = await fetch(`${API_URL}/delete-all-posts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ admin_id })
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async deleteAllUsers(admin_id) {
        try {
            const res = await fetch(`${API_URL}/delete-all-users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ admin_id })
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async deleteEverything(admin_id) {
        try {
            const res = await fetch(`${API_URL}/delete-everything`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ admin_id })
            });
            return await res.json();
        } catch (error) {
            return { error: 'Network error' };
        }
    },

    async isFollowing(follower_id, following_id) {
        try {
            const res = await fetch(`${API_URL}/is-following?follower_id=${follower_id}&following_id=${following_id}`);
            return await res.json();
        } catch (error) {
            return { is_following: false };
        }
    },

    async editMessage(id, sender_id, message) {
        try {
            const res = await fetch(`${API_URL}/message/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sender_id, message })
            });
            return await res.json();
        } catch (error) {
            return { success: false, error: 'Network error' };
        }
    },

    async deleteMessage(id) {
        try {
            const res = await fetch(`${API_URL}/message/${id}`, { method: 'DELETE' });
            return await res.json();
        } catch (error) {
            console.error('❌ Ошибка удаления сообщения:', error);
            return { error: 'Network error' };
        }
    }
};
// ==================== СИНХРОНИЗАЦИЯ ПРАВ ====================

let permissionSyncTimer = null;
let permissionSyncRunning = false;

async function syncCurrentUserPermissions() {
    if (!currentUser || permissionSyncRunning) return;

    permissionSyncRunning = true;

    try {
        const freshUser = await API.getUser(currentUser.id);

        if (!freshUser || freshUser.error) return;

        const oldAdmin = Number(currentUser.is_admin) || 0;
        const oldSuperAdmin = Number(currentUser.is_super_admin) || 0;

        const newAdmin = Number(freshUser.is_admin) || 0;
        const newSuperAdmin = Number(freshUser.is_super_admin) || 0;

        // Если права изменились
        if (
            oldAdmin !== newAdmin ||
            oldSuperAdmin !== newSuperAdmin
        ) {
            currentUser = {
                ...currentUser,
                username: freshUser.username,
                full_name: freshUser.full_name,
                bio: freshUser.bio || '',
                profile_pic: freshUser.profile_pic || '',
                is_admin: newAdmin,
                is_super_admin: newSuperAdmin
            };

            // Обновляем сохранённого пользователя
            localStorage.setItem(
                'instagram_user',
                JSON.stringify(currentUser)
            );

            console.log(
                `🔄 Права обновлены: admin=${newAdmin}, superAdmin=${newSuperAdmin}`
            );

            // Если админку забрали
            if (!newAdmin && currentPage === 'admin') {
                navigateTo('home');
            } else {
                // Обновляем текущую страницу
                navigateTo(currentPage);
            }
        }

    } catch (error) {
        console.error(
            '❌ Ошибка синхронизации прав:',
            error
        );
    } finally {
        permissionSyncRunning = false;
    }
}


function startPermissionSync() {

    if (permissionSyncTimer) {
        clearInterval(permissionSyncTimer);
    }

    if (!currentUser) return;

    // Проверяем права каждые 3 секунды
    permissionSyncTimer = setInterval(
        syncCurrentUserPermissions,
        3000
    );

    syncCurrentUserPermissions();
}


function stopPermissionSync() {

    if (permissionSyncTimer) {
        clearInterval(permissionSyncTimer);

        permissionSyncTimer = null;
    }
}
// ==================== НАВИГАЦИЯ ====================
function renderBottomNav(activePage) {
    if (!currentUser) return '';

    const navItems = [
        {
            id: 'home',
            icon: '<img src="./icons/home.png" class="nav-icon-img" alt="Главная">',
            label: 'Главная'
        },
        {
            id: 'search',
            icon: '<img src="./icons/search.png" class="nav-icon-img" alt="Поиск">',
            label: 'Поиск'
        },
        {
            id: 'create',
            icon: '<img src="./icons/create.png" class="nav-icon-img" alt="Создать">',
            label: 'Создать'
        },
        {
            id: 'messages',
            icon: '<img src="./icons/message.png" class="nav-icon-img" alt="Сообщения">',
            label: 'Сообщения'
        },
        {
            id: 'notifications',
            icon: '<img src="./icons/notification.png" class="nav-icon-img" alt="Уведомления">',
            label: 'Уведомления'
        },
        {
            id: 'profile',
            icon: '<img src="./icons/profile.png" class="nav-icon-img" alt="Профиль">',
            label: 'Профиль'
        }
    ];

    if (currentUser.is_admin) {
        navItems.push({
            id: 'admin',
            icon: '<img src="./icons/admin.png" class="nav-icon-img" alt="Админ">',
            label: 'Админ'
        });
    }

    return `
        <div class="bottom-nav">
            <div class="bottom-nav-inner">
                ${navItems.map(item => `
                    <button
                        class="nav-item ${activePage === item.id ? 'active' : ''}"
                        onclick="navigateTo('${item.id}')"
                    >
                        <span class="icon">${item.icon}</span>
                        <span class="label">${item.label}</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
}

window.navigateTo = function(page) {
    currentPage = page;
    switch (page) {
        case 'home': renderHome(); break;
        case 'search': renderSearch(); break;
        case 'create': renderCreatePost(); break;
        case 'messages': renderMessages(); break;
        case 'notifications': renderNotifications(); break;
        case 'profile': renderProfile(currentUser.id); break;
        case 'admin': renderAdmin(); break;
        default: renderHome();
    }
};

// ==================== АУТЕНТИФИКАЦИЯ ====================
function renderAuth() {
    document.getElementById('app').innerHTML = `
        <div class="auth-container">
            <div class="auth-box">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h1>📸 Instagram</h1>
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:24px; cursor:pointer; transition:all 0.3s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                </div>
                <div class="auth-tabs">
                    <button class="auth-tab active" onclick="switchAuthTab('login')">Вход</button>
                    <button class="auth-tab" onclick="switchAuthTab('register')">Регистрация</button>
                </div>
                <div id="errorMessage" class="error"></div>
                <div id="successMessage" class="success"></div>
                <form id="loginForm" class="auth-form">
                    <input type="text" id="loginUsername" placeholder="Имя пользователя" required>
                    <input type="password" id="loginPassword" placeholder="Пароль" required>
                    <button type="submit">Войти</button>
                </form>
                <form id="registerForm" class="auth-form" style="display:none;">
                    <input type="text" id="regFullName" placeholder="Полное имя" required>
                    <input type="text" id="regUsername" placeholder="Имя пользователя" required>
                    <input type="password" id="regPassword" placeholder="Пароль" required>
                    <button type="submit">Зарегистрироваться</button>
                </form>
            </div>
        </div>
    `;
    applyTheme();

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        const result = await API.login({ username, password });

if (result.success) {
    currentUser = result.user;

    localStorage.setItem(
        'instagram_user',
        JSON.stringify(currentUser)
    );

    startPermissionSync();

    renderHome();
} else {
            showError(result.error || 'Неверные данные');
        }
    });

    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('regFullName').value;
        const username = document.getElementById('regUsername').value;
        const password = document.getElementById('regPassword').value;

        const result = await API.register({ username, password, full_name: fullName });

        if (result.success) {
            showSuccess('Регистрация успешна! Теперь войдите.');
            setTimeout(() => {
                switchAuthTab('login');
                document.getElementById('loginUsername').value = username;
                hideMessages();
            }, 2000);
        } else {
            showError(result.error || 'Ошибка регистрации');
        }
    });
}

window.switchAuthTab = function(tab) {
    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    hideMessages();

    if (tab === 'login') {
        tabs[0].classList.add('active');
        tabs[1].classList.remove('active');
        loginForm.style.display = 'flex';
        registerForm.style.display = 'none';
    } else {
        tabs[1].classList.add('active');
        tabs[0].classList.remove('active');
        registerForm.style.display = 'flex';
        loginForm.style.display = 'none';
    }
};

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    document.getElementById('successMessage').style.display = 'none';
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    document.getElementById('errorMessage').style.display = 'none';
}

function hideMessages() {
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('successMessage').style.display = 'none';
}

// ==================== ГЛАВНАЯ ====================
async function renderHome() {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const posts = await API.getPosts();

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('search')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🔍</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div class="posts-feed" id="postsFeed">
                ${posts.length === 0 ? `
                    <div style="text-align:center;padding:60px 20px;color:#8e8e8e;">
                        <div style="font-size:48px;margin-bottom:20px;">📸</div>
                        <h3>Нет постов</h3>
                        <p style="margin-top:10px;">Создайте первый пост!</p>
                        <button onclick="navigateTo('create')" style="margin-top:20px;padding:12px 30px;background:#0095f6;color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer;">
                            Создать пост
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
        ${renderBottomNav('home')}
    `;
    applyTheme();

    const feed = document.getElementById('postsFeed');
    for (const post of posts) {
        const comments = await API.getComments(post.id);
        const isOwner = post.user_id === currentUser.id;
        const isAdmin = currentUser.is_admin;
        const postDiv = document.createElement('div');
        postDiv.className = 'post-card';

        const commentsHtml = comments.map(c => {
            const escapedComment = c.comment.replace(/'/g, "\\'").replace(/"/g, '&quot;');
            const canEdit = isAdmin || c.user_id === currentUser.id;
            const canDelete = isOwner || isAdmin || c.user_id === currentUser.id;

            return `
                <div class="comment" id="comment-${c.id}" data-owner-id="${c.user_id}">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <a class="comment-username" onclick="renderProfile(${c.user_id})" style="font-weight:600;cursor:pointer;color:${isDarkMode ? '#0095f6' : '#262626'};text-decoration:none;">${c.username}</a>
                        <span>${c.comment}</span>
                        <span style="font-size:11px; color:#8e8e8e; margin-left:auto;">
                            ${c.formatted_date || 'Только что'}
                        </span>
                        ${canDelete ? `
                            <span style="display:flex; gap:5px; margin-left:4px;">
                                ${canEdit ? `<button onclick="editComment(${c.id}, '${escapedComment}')" style="background:none;border:none;font-size:12px;cursor:pointer;color:#0095f6;">✏️</button>` : ''}
                                <button onclick="deleteComment(${c.id})" style="background:none;border:none;font-size:12px;cursor:pointer;color:#ed4956;">🗑️</button>
                            </span>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        postDiv.innerHTML = `
            <div class="post-header">
                <div class="post-user">
                    ${post.profile_pic ?
                        `<img src="${getImageUrl(post.profile_pic)}" class="post-avatar">` :
                        `<div class="post-avatar-placeholder">👤</div>`
                    }
                    <a class="post-username" onclick="renderProfile(${post.user_id})">${post.username}</a>
                    <span class="post-fullname">${post.full_name || ''}</span>
                </div>
                ${(isOwner || isAdmin) ? `
                    <div style="margin-left:auto;display:flex;gap:8px;">
                        ${isAdmin ? `<span style="font-size:11px;color:#0095f6;display:flex;align-items:center;">👑</span>` : ''}
                        <button onclick="editPost(${post.id}, '${post.caption || ''}')" style="background:none;border:none;font-size:18px;cursor:pointer;">✏️</button>
                        <button onclick="changePostImage(${post.id})" style="background:none;border:none;font-size:18px;cursor:pointer;">🖼️</button>
                        <button onclick="deleteMyPost(${post.id})" style="background:none;border:none;color:#ed4956;font-size:18px;cursor:pointer;">🗑️</button>
                    </div>
                ` : ''}
            </div>
            <div class="post-image"><img src="${getImageUrl(post.image)}"></div>
            <div class="post-actions">
                <button class="like-btn ${post.user_liked ? 'liked' : ''}" data-post-id="${post.id}">
                    ${post.user_liked ? '❤️' : '🤍'}
                </button>
                <span class="like-count" id="like-count-${post.id}">${post.like_count}</span>
                <button class="comment-toggle" onclick="document.getElementById('comments-${post.id}').scrollIntoView()">💬</button>
                <span>${comments.length}</span>
            </div>
            <div class="post-caption">${post.caption || ''}</div>
            <div style="padding:0 15px 10px; font-size:12px; color:#8e8e8e;">
                ${post.formatted_date || 'Только что'}
            </div>
            <div class="comments-section" id="comments-${post.id}">
                ${commentsHtml}
                <form class="comment-form" data-post-id="${post.id}">
                    <input type="text" class="comment-input" placeholder="Добавить комментарий..." required>
                    <button type="submit" class="comment-submit">Отправить</button>
                </form>
            </div>
        `;
        feed.appendChild(postDiv);
    }

    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            const postId = this.dataset.postId;
            const result = await API.like({ user_id: currentUser.id, post_id: postId });
            const countSpan = document.getElementById('like-count-' + postId);
            countSpan.textContent = result.like_count;
            if (result.status === 'liked') {
                this.textContent = '❤️';
                this.classList.add('liked');
            } else {
                this.textContent = '🤍';
                this.classList.remove('liked');
            }
        });
    });

    document.querySelectorAll('.comment-form').forEach(form => {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const postId = this.dataset.postId;
            const input = this.querySelector('.comment-input');
            const comment = input.value.trim();

            if (!comment) return;

            try {
                const result = await API.comment({
                    user_id: currentUser.id,
                    post_id: parseInt(postId),
                    comment: comment
                });

                if (result.status === 'success') {
                    const commentsSection = document.getElementById('comments-' + postId);
                    const newComment = document.createElement('div');
                    newComment.className = 'comment';
                    newComment.id = 'comment-' + result.comment_id;
                    newComment.dataset.ownerId = currentUser.id;
                    const escapedNewComment = comment.replace(/'/g, "\\'").replace(/"/g, '&quot;');

                    newComment.innerHTML = `
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <a class="comment-username" onclick="renderProfile(${currentUser.id})" style="font-weight:600;cursor:pointer;color:${isDarkMode ? '#0095f6' : '#262626'};text-decoration:none;">${result.username}</a>
                            <span>${result.comment}</span>
                            <span style="font-size:11px; color:#8e8e8e; margin-left:auto;">
                                Только что
                            </span>
                            ${(currentUser.is_admin || result.user_id === currentUser.id) ? `
                                <span style="display:flex; gap:5px; margin-left:4px;">
                                    ${currentUser.is_admin ? `<button onclick="editComment(${result.comment_id}, '${escapedNewComment}')" style="background:none;border:none;font-size:12px;cursor:pointer;color:#0095f6;">✏️</button>` : ''}
                                    <button onclick="deleteComment(${result.comment_id})" style="background:none;border:none;font-size:12px;cursor:pointer;color:#ed4956;">🗑️</button>
                                </span>
                            ` : ''}
                        </div>
                    `;
                    commentsSection.insertBefore(newComment, commentsSection.lastElementChild);
                    input.value = '';
                } else {
                    alert('Ошибка при отправке комментария');
                }
            } catch (error) {
                console.error('❌ Ошибка:', error);
                alert('Ошибка при отправке комментария');
            }
        });
    });
}

// ==================== ИЗМЕНЕНИЕ ФОТОГРАФИИ ПОСТА ====================
window.changePostImage = function(postId) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('image', file);
            const result = await API.updatePostImage(postId, formData);
            if (result.success) {
                renderHome();
            } else {
                alert('Ошибка при изменении фото');
            }
        }
    };
    input.click();
};

// ==================== ИЗМЕНЕНИЕ ФОТО ПРОФИЛЯ ====================
window.changeProfilePhoto = function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('Файл слишком большой! Максимум 5MB.');
                return;
            }
            const formData = new FormData();
            formData.append('profile_pic', file);
            try {
                const result = await API.updateProfilePhoto(currentUser.id, formData);
                if (result.success) {
                    currentUser.profile_pic = result.profile_pic;
                    localStorage.setItem('instagram_user', JSON.stringify(currentUser));
                    renderProfile(currentUser.id);
                } else {
                    alert('Ошибка при изменении фото профиля: ' + (result.error || 'Неизвестная ошибка'));
                }
            } catch (error) {
                console.error('Ошибка:', error);
                alert('Ошибка при загрузке фото');
            }
        }
    };
    input.click();
};

// ==================== РЕДАКТИРОВАНИЕ ПРОФИЛЯ ====================
window.openEditProfileModal = function() {
    console.log('📝 Открытие редактирования профиля');
    
    const modal = document.getElementById('editProfileModal');
    if (!modal) {
        const modalHtml = `
            <div id="editProfileModal" class="modal">
                <div class="modal-content" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'}; border-radius:16px; padding:30px; max-width:450px; margin:10% auto; box-shadow:0 24px 64px rgba(0,0,0,0.2);">
                    <span class="close" onclick="closeEditProfileModal()" style="color:${isDarkMode ? 'white' : '#8e8e8e'}; font-size:28px; cursor:pointer; float:right; background:none; border:none; padding:0 4px;">&times;</span>
                    <h3 style="margin-bottom:20px; color:${isDarkMode ? 'white' : '#262626'};">✏️ Редактировать профиль</h3>
                    <form id="editProfileForm">
                        <input type="text" id="editUsername" placeholder="Имя пользователя" value="${currentUser.username || ''}" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="text" id="editFullName" placeholder="Полное имя" value="${currentUser.full_name || ''}" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="password" id="editPassword" placeholder="Новый пароль (оставьте пустым, чтобы не менять)" style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <textarea id="editBio" placeholder="О себе..." rows="3" style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box; resize:vertical; font-family:inherit;">${currentUser.bio || ''}</textarea>
                        <div style="font-size:12px; color:#8e8e8e; text-align:center; margin-bottom:12px;">
                            ⚠️ Пароль меняется только если вы его заполнили
                        </div>
                        <button type="submit" style="width:100%; padding:14px; background:#0095f6; color:white; border:none; border-radius:10px; font-size:16px; font-weight:600; cursor:pointer; transition:all 0.3s;">💾 Сохранить изменения</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.getElementById('editProfileForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('editUsername').value.trim();
            const full_name = document.getElementById('editFullName').value.trim();
            const bio = document.getElementById('editBio').value.trim();
            const password = document.getElementById('editPassword').value.trim();
            
            console.log('📤 Отправка данных:', { username, full_name, bio, password: password ? '****' : 'не меняется' });
            
            if (!username) {
                alert('Имя пользователя не может быть пустым!');
                return;
            }
            if (!full_name) {
                alert('Полное имя не может быть пустым!');
                return;
            }

            const data = {
                username: username,
                full_name: full_name,
                bio: bio
            };
            
            if (password && password.length > 0) {
                if (password.length < 4) {
                    alert('Пароль должен содержать минимум 4 символа!');
                    return;
                }
                data.password = password;
            }

            try {
                const result = await API.updateUser(currentUser.id, data);
                console.log('📥 Ответ сервера:', result);

                if (result.success) {
                    currentUser.username = username;
                    currentUser.full_name = full_name;
                    currentUser.bio = bio;
                    localStorage.setItem('instagram_user', JSON.stringify(currentUser));
                    
                    closeEditProfileModal();
                    renderProfile(currentUser.id);
                    
                    const successMsg = password ? '✅ Профиль и пароль обновлены!' : '✅ Профиль обновлён!';
                    alert(successMsg);
                } else {
                    alert('Ошибка при обновлении профиля: ' + (result.error || 'Неизвестная ошибка'));
                }
            } catch (error) {
                console.error('❌ Ошибка:', error);
                alert('Ошибка при отправке запроса');
            }
        });
    }

    document.getElementById('editUsername').value = currentUser.username || '';
    document.getElementById('editFullName').value = currentUser.full_name || '';
    document.getElementById('editBio').value = currentUser.bio || '';
    document.getElementById('editPassword').value = '';
    document.getElementById('editProfileModal').style.display = 'block';
};

window.closeEditProfileModal = function() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.style.display = 'none';
    }
};

// ==================== РЕДАКТИРОВАНИЕ/УДАЛЕНИЕ ПОСТА ====================
window.editPost = function(postId, currentCaption) {
    const newCaption = prompt('Изменить описание поста:', currentCaption);
    if (newCaption !== null && newCaption !== currentCaption) {
        API.updatePost(postId, newCaption).then(result => {
            if (result.success) {
                renderHome();
            } else {
                alert('Ошибка при редактировании поста');
            }
        });
    }
};

window.deleteMyPost = function(postId) {
    if (confirm('Удалить этот пост?')) {
        API.deletePost(postId).then(result => {
            if (result.success) {
                renderHome();
            } else {
                alert('Ошибка при удалении поста');
            }
        });
    }
};

// ==================== РЕДАКТИРОВАНИЕ/УДАЛЕНИЕ КОММЕНТАРИЯ ====================
window.editComment = function(commentId, currentComment) {
    const newComment = prompt('Изменить комментарий:', currentComment);
    if (newComment !== null && newComment !== currentComment) {
        API.updateComment(commentId, newComment).then(result => {
            if (result.success) {
                const commentElement = document.getElementById('comment-' + commentId);
                if (commentElement) {
                    const usernameLink = commentElement.querySelector('.comment-username');
                    const username = usernameLink ? usernameLink.textContent : 'Пользователь';
                    const userId = commentElement.dataset.ownerId || currentUser.id;
                    const escapedNewComment = newComment.replace(/'/g, "\\'").replace(/"/g, '&quot;');

                    commentElement.innerHTML = `
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <a class="comment-username" onclick="renderProfile(${userId})" style="font-weight:600;cursor:pointer;color:${isDarkMode ? '#0095f6' : '#262626'};text-decoration:none;">${username}</a>
                            <span>${newComment}</span>
                            <span style="font-size:11px; color:#8e8e8e; margin-left:auto;">
                                Только что
                            </span>
                            ${(currentUser.is_admin || parseInt(userId) === currentUser.id) ? `
                                <span style="display:flex; gap:5px; margin-left:4px;">
                                    ${currentUser.is_admin ? `<button onclick="editComment(${commentId}, '${escapedNewComment}')" style="background:none;border:none;font-size:12px;cursor:pointer;color:#0095f6;">✏️</button>` : ''}
                                    <button onclick="deleteComment(${commentId})" style="background:none;border:none;font-size:12px;cursor:pointer;color:#ed4956;">🗑️</button>
                                </span>
                            ` : ''}
                        </div>
                    `;
                }
            } else {
                alert('Ошибка при редактировании комментария');
            }
        });
    }
};

window.deleteComment = function(commentId) {
    if (confirm('Удалить этот комментарий?')) {
        API.deleteComment(commentId).then(result => {
            if (result.success) {
                const commentElement = document.getElementById('comment-' + commentId);
                if (commentElement) {
                    commentElement.remove();
                }
            } else {
                alert('Ошибка при удалении комментария');
            }
        });
    }
};

// ==================== ПОИСК ====================
async function renderSearch() {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const allUsers = await API.search('');

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none;border:none;font-size:22px;cursor:pointer;margin-right:10px;transition:all 0.3s;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px;transition:all 0.3s;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div style="max-width:600px;margin:0 auto;">
                <div style="position:relative;">
                    <input type="text" class="search-input" id="searchInput" placeholder="Поиск пользователей..." style="width:100%;padding:12px 20px;border-radius:25px;border:2px solid #dbdbdb;font-size:16px;outline:none;background:${isDarkMode ? '#2d2d2d' : 'white'};color:${isDarkMode ? 'white' : '#262626'};" oninput="searchUsers(this.value)">
                    <div id="searchResults" style="margin-top:15px;"></div>
                </div>
            </div>
        </div>
        ${renderBottomNav('search')}
    `;
    applyTheme();
    displaySearchResults(allUsers);
}

async function searchUsers(query) {
    const results = await API.search(query);
    displaySearchResults(results);
}

function displaySearchResults(users) {
    const container = document.getElementById('searchResults');
    if (!container) return;

    if (users.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:40px;color:#8e8e8e;">
                <h3>😕 Не найдено</h3>
                <p>Пользователи не найдены</p>
            </div>
        `;
    } else {
        container.innerHTML = users.map(user => `
            <div style="display:flex;align-items:center;gap:15px;padding:12px 15px;background:${isDarkMode ? '#2d2d2d' : 'white'};border:1px solid #dbdbdb;border-radius:12px;margin-bottom:8px;cursor:pointer;transition:all 0.3s;" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'" onclick="renderProfile(${user.id})">
                ${user.profile_pic ?
                    `<img src="${getImageUrl(user.profile_pic)}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;border:2px solid #0095f6;">` :
                    `<span style="font-size:32px;">👤</span>`
                }
                <div>
                    <div style="font-weight:600;color:${isDarkMode ? 'white' : '#262626'};">${user.username}</div>
                    <div style="color:#8e8e8e;font-size:14px;">${user.full_name || ''}</div>
                </div>
            </div>
        `).join('');
    }
}

// ==================== ПРОФИЛЬ ====================
async function renderProfile(userId) {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const user = await API.getUser(userId);
    const posts = await API.getPosts(userId);
    const isOwnProfile = userId === currentUser.id;
    const isAdmin = currentUser.is_admin;
    let isFollowing = false;

    if (!isOwnProfile && user) {
        const followStatus = await API.isFollowing(currentUser.id, userId);
        isFollowing = followStatus.is_following;
    }

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                    ${isOwnProfile ? `
                        <button class="logout-btn" onclick="logout()" title="Выйти" style="background:none; border:none; font-size:24px; cursor:pointer; color:#ed4956; padding:6px 10px; border-radius:50%; transition:all 0.3s; display:flex; align-items:center; justify-content:center; width:40px; height:40px;" onmouseover="this.style.background='rgba(237,73,86,0.1)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">✕</button>
                    ` : ''}
                </div>
            </div>
        </nav>
        <div class="container">
            <div class="profile-header">
                <div class="profile-avatar" style="position:relative; cursor:pointer;" ${isOwnProfile ? `onclick="changeProfilePhoto()"` : ''} title="${isOwnProfile ? 'Изменить фото профиля' : ''}">
                    ${user && user.profile_pic ?
                        `<img src="${getImageUrl(user.profile_pic)}" class="profile-avatar-img">` :
                        `<div class="profile-avatar-placeholder">👤</div>`
                    }
                    ${isOwnProfile ? `
                        <div style="position:absolute; bottom:5px; right:5px; background:rgba(0,0,0,0.6); color:white; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-size:14px; border:2px solid white;">
                            📷
                        </div>
                    ` : ''}
                </div>
                <div class="profile-info">
                    <div class="profile-name">
                        <h2>${user ? user.username : 'Unknown'}</h2>
                        ${!isOwnProfile && user ? `
                            <button class="follow-btn ${isFollowing ? 'unfollow' : 'follow'}" data-user-id="${user.id}">
                                ${isFollowing ? 'Отписаться' : 'Подписаться'}
                            </button>
                            <button class="follow-btn" style="background:#0095f6;color:white;" onclick="openChatFromProfile(${user.id})">
                                💬 Сообщение
                            </button>
                        ` :
                            `<button class="follow-btn" style="background:#efefef;cursor:default;">Это вы</button>`
                        }
                        ${isOwnProfile ? `
                            <button onclick="changeProfilePhoto()" style="padding:8px 16px; background:#0095f6; color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer; font-size:14px; transition:all 0.3s;">
                                📷 Фото
                            </button>
                            <button onclick="openEditProfileModal()" style="padding:8px 16px; background:#0095f6; color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer; font-size:14px; transition:all 0.3s;">
                                ✏️ Редактировать
                            </button>
                        ` : ''}
                    </div>
                    <div class="profile-stats">
                        <span><strong>${user ? user.post_count || 0 : 0}</strong> публикаций</span>
                        <span><strong id="follower-count">${user ? user.follower_count || 0 : 0}</strong> подписчиков</span>
                        <span><strong>${user ? user.following_count || 0 : 0}</strong> подписок</span>
                    </div>
                    <div class="profile-bio">
                        <h3>${user ? user.full_name : ''}</h3>
                        <p>${user ? user.bio || '' : ''}</p>
                    </div>
                </div>
            </div>
            <div class="profile-posts" id="profilePosts">
                ${posts.map(p => `
                    <div class="profile-post" style="position:relative; aspect-ratio:1; overflow:hidden; cursor:pointer; border-radius:8px; background:${isDarkMode ? '#2d2d2d' : '#f1f3f5'};">
                        <img src="${getImageUrl(p.image)}" style="width:100%; height:100%; object-fit:cover;">
                        ${(p.user_id === currentUser.id || isAdmin) ? `
                            <div style="position:absolute; top:8px; right:8px; display:flex; gap:6px; z-index:10;">
                                ${isAdmin && p.user_id !== currentUser.id ? `<span style="color:#fff;background:rgba(0,149,246,0.8);padding:2px 6px;border-radius:4px;font-size:10px;">👑</span>` : ''}
                                <button onclick="event.stopPropagation();editPost(${p.id}, '${p.caption || ''}')" style="background:rgba(0,0,0,0.6);border:none;color:white;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:11px;">✏️</button>
                                <button onclick="event.stopPropagation();changePostImage(${p.id})" style="background:rgba(0,0,0,0.6);border:none;color:white;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:11px;">🖼️</button>
                                <button onclick="event.stopPropagation();deleteMyPost(${p.id})" style="background:rgba(237,73,86,0.8);border:none;color:white;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:11px;">🗑️</button>
                            </div>
                        ` : ''}
                        <div style="position:absolute; bottom:0; left:0; right:0; padding:12px 14px; background:linear-gradient(transparent, rgba(0,0,0,0.7)); display:flex; justify-content:center; gap:30px; color:white; font-size:15px; font-weight:600; z-index:5;">
                            <span>❤️ ${p.like_count}</span>
                            <span>💬 ${p.comment_count}</span>
                        </div>
                        <div style="position:absolute; top:0; left:0; right:0; bottom:0; z-index:1;" onclick="openPostModal(${p.id})"></div>
                    </div>
                `).join('')}
            </div>
        </div>
        ${renderBottomNav('profile')}
    `;
    applyTheme();

    if (!isOwnProfile && user) {
        const followBtn = document.querySelector('.follow-btn');
        if (followBtn) {
            followBtn.addEventListener('click', async function() {
                const userId = this.dataset.userId;
                const result = await API.follow({
                    follower_id: currentUser.id,
                    following_id: userId
                });

                if (result.status === 'followed') {
                    this.textContent = 'Отписаться';
                    this.className = 'follow-btn unfollow';
                } else {
                    this.textContent = 'Подписаться';
                    this.className = 'follow-btn follow';
                }
                const countSpan = document.getElementById('follower-count');
                if (countSpan) {
                    countSpan.textContent = result.follower_count;
                }
            });
        }
    }
}

window.openChatFromProfile = function(userId) {
    navigateTo('messages');
    setTimeout(() => {
        if (window.openChat) {
            window.openChat(userId);
        }
    }, 300);
};

// ==================== МОДАЛЬНОЕ ОКНО ДЛЯ ПОСТА ====================
async function openPostModal(postId) {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const posts = await API.getPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const comments = await API.getComments(postId);
    const isOwner = post.user_id === currentUser.id;
    const isAdmin = currentUser.is_admin;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'}; border-radius:16px; padding:28px; max-width:600px; margin:5% auto; box-shadow:0 24px 64px rgba(0,0,0,0.2);">
            <span class="close" onclick="this.closest('.modal').remove()" style="color:${isDarkMode ? 'white' : '#8e8e8e'}; font-size:28px; cursor:pointer; float:right; background:none; border:none; padding:0 4px;">&times;</span>

            <div style="display:flex; align-items:center; gap:12px; margin-bottom:15px;">
                ${post.profile_pic ?
                    `<img src="${getImageUrl(post.profile_pic)}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #0095f6;">` :
                    `<span style="font-size:32px;">👤</span>`
                }
                <div>
                    <div style="font-weight:600;">${post.username}</div>
                    <div style="color:#8e8e8e;font-size:12px;">${post.full_name || ''}</div>
                </div>
                ${(isOwner || isAdmin) ? `
                    <div style="margin-left:auto;display:flex;gap:8px;">
                        ${isAdmin && !isOwner ? `<span style="color:#0095f6;font-size:12px;">👑</span>` : ''}
                        <button onclick="this.closest('.modal').remove();editPost(${post.id}, '${post.caption || ''}')" style="background:none;border:none;font-size:18px;cursor:pointer;">✏️</button>
                        <button onclick="this.closest('.modal').remove();changePostImage(${post.id})" style="background:none;border:none;font-size:18px;cursor:pointer;">🖼️</button>
                        <button onclick="this.closest('.modal').remove();deleteMyPost(${post.id})" style="background:none;border:none;color:#ed4956;font-size:18px;cursor:pointer;">🗑️</button>
                    </div>
                ` : ''}
            </div>

            <div style="margin-bottom:15px;">
                <img src="${getImageUrl(post.image)}" style="width:100%;border-radius:8px;">
            </div>

            <div style="display:flex; gap:15px; margin-bottom:10px;">
                <button class="like-btn ${post.user_liked ? 'liked' : ''}" data-post-id="${post.id}" style="font-size:28px; background:none; border:none; cursor:pointer; color:${isDarkMode ? 'white' : '#262626'};">
                    ${post.user_liked ? '❤️' : '🤍'}
                </button>
                <span style="font-weight:600; font-size:16px; color:${isDarkMode ? 'white' : '#262626'};" id="modal-like-count-${post.id}">${post.like_count}</span>
                <span style="color:#8e8e8e;">💬 ${comments.length}</span>
            </div>

            <div style="margin-bottom:15px; padding:10px 0; border-bottom:1px solid #efefef; color:${isDarkMode ? '#ddd' : '#262626'};">
                ${post.caption || ''}
            </div>

            <div style="padding:0 0 10px 0; font-size:12px; color:#8e8e8e;">
                ${post.formatted_date || 'Только что'}
            </div>

            <div id="modal-comments-${post.id}" style="max-height:200px; overflow-y:auto; margin-bottom:10px; color:${isDarkMode ? '#ddd' : '#262626'};">
                ${comments.map(c => `
                    <div style="padding:5px 0; font-size:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:4px;">
                        <div>
                            <strong style="cursor:pointer;" onclick="this.closest('.modal').remove();renderProfile(${c.user_id})">${c.username}</strong>
                            <span>${c.comment}</span>
                            <span style="font-size:10px; color:#8e8e8e; margin-left:8px;">
                                ${c.formatted_date || 'Только что'}
                            </span>
                        </div>
                        ${(isAdmin || c.user_id === currentUser.id) ? `
                            <span style="display:flex; gap:5px;">
                                <button onclick="this.closest('.modal').remove();editComment(${c.id}, '${c.comment}')" style="background:none;border:none;font-size:14px;cursor:pointer;color:#0095f6;padding:4px 8px;border-radius:6px;">✏️</button>
                                <button onclick="this.closest('.modal').remove();deleteComment(${c.id})" style="background:none;border:none;font-size:14px;cursor:pointer;color:#ed4956;padding:4px 8px;border-radius:6px;">🗑️</button>
                            </span>
                        ` : ''}
                    </div>
                `).join('')}
            </div>

            <form class="comment-form" data-post-id="${post.id}" style="display:flex; gap:10px; border-top:1px solid #efefef; padding-top:12px; margin-top:12px;">
                <input type="text" class="comment-input" placeholder="Добавить комментарий..." required style="flex:1; padding:10px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; outline:none; transition:all 0.3s;">
                <button type="submit" class="comment-submit" style="background:#0095f6; color:white; border:none; border-radius:10px; padding:10px 20px; font-weight:600; cursor:pointer; transition:all 0.3s;">Отправить</button>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
        }
    });

    modal.querySelector('.like-btn').addEventListener('click', async function() {
        const postId = this.dataset.postId;
        const result = await API.like({ user_id: currentUser.id, post_id: postId });
        const countSpan = document.getElementById('modal-like-count-' + postId);
        countSpan.textContent = result.like_count;
        if (result.status === 'liked') {
            this.textContent = '❤️';
            this.classList.add('liked');
        } else {
            this.textContent = '🤍';
            this.classList.remove('liked');
        }
    });

    modal.querySelector('.comment-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        const postId = this.dataset.postId;
        const input = this.querySelector('.comment-input');
        const comment = input.value.trim();

        if (!comment) return;

        try {
            const result = await API.comment({
                user_id: currentUser.id,
                post_id: parseInt(postId),
                comment: comment
            });

            if (result.status === 'success') {
                const commentsContainer = document.getElementById('modal-comments-' + postId);
                const newComment = document.createElement('div');
                newComment.style.cssText = 'padding:5px 0; font-size:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:4px;';
                newComment.innerHTML = `
                    <div>
                        <strong style="cursor:pointer;" onclick="this.closest('.modal').remove();renderProfile(${currentUser.id})">${result.username}</strong>
                        <span>${result.comment}</span>
                        <span style="font-size:10px; color:#8e8e8e; margin-left:8px;">
                            Только что
                        </span>
                    </div>
                    ${currentUser.is_admin ? `
                        <span style="display:flex; gap:5px;">
                            <button onclick="this.closest('.modal').remove();editComment(${result.comment_id}, '${result.comment}')" style="background:none;border:none;font-size:14px;cursor:pointer;color:#0095f6;padding:4px 8px;border-radius:6px;">✏️</button>
                            <button onclick="this.closest('.modal').remove();deleteComment(${result.comment_id})" style="background:none;border:none;font-size:14px;cursor:pointer;color:#ed4956;padding:4px 8px;border-radius:6px;">🗑️</button>
                        </span>
                    ` : ''}
                `;
                commentsContainer.appendChild(newComment);
                input.value = '';
            }
        } catch (error) {
            console.error('❌ Ошибка:', error);
            alert('Ошибка при отправке комментария');
        }
    });
}

// ==================== СОЗДАНИЕ ПОСТА ====================
function renderCreatePost() {
    if (!currentUser) {
        renderAuth();
        return;
    }

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div class="create-post-container" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'};">
                <h2>Создать новый пост</h2>
                <div id="message" class="error"></div>
                <form class="create-post-form" id="createPostForm" enctype="multipart/form-data">
                    <div class="form-group">
                        <label for="image" style="color:${isDarkMode ? '#ddd' : '#262626'};">Выберите изображение:</label>
                        <input type="file" name="image" id="image" accept="image/*" required style="color:${isDarkMode ? '#ddd' : '#262626'};">
                    </div>
                    <div class="form-group">
                        <label for="caption" style="color:${isDarkMode ? '#ddd' : '#262626'};">Описание:</label>
                        <textarea name="caption" id="caption" rows="4" placeholder="Что у вас нового?" style="background:${isDarkMode ? '#2d2d2d' : 'white'}; color:${isDarkMode ? 'white' : '#262626'};"></textarea>
                    </div>
                    <button type="submit" style="padding:12px; background:linear-gradient(45deg, #0095f6, #ed4956); color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer; transition:all 0.3s; font-size:16px; width:100%;">
                        🚀 Опубликовать
                    </button>
                </form>
            </div>
        </div>
        ${renderBottomNav('create')}
    `;
    applyTheme();

    document.getElementById('createPostForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const file = document.getElementById('image').files[0];
        if (!file) {
            document.getElementById('message').className = 'error';
            document.getElementById('message').textContent = 'Выберите изображение!';
            document.getElementById('message').style.display = 'block';
            return;
        }

        const formData = new FormData(this);
        formData.append('user_id', currentUser.id);

        const result = await API.createPost(formData);
        const messageDiv = document.getElementById('message');

        if (result.success) {
            messageDiv.className = 'success';
            messageDiv.textContent = '✅ Пост создан успешно!';
            messageDiv.style.display = 'block';
            setTimeout(() => navigateTo('home'), 1500);
        } else {
            messageDiv.className = 'error';
            messageDiv.textContent = result.error || 'Ошибка при создании поста';
            messageDiv.style.display = 'block';
        }
    });
}

// ==================== УВЕДОМЛЕНИЯ ====================
async function renderNotifications() {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const notifications = await API.getNotifications(currentUser.id);

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div style="max-width:600px;margin:0 auto;">
                <h2 style="color:${isDarkMode ? 'white' : '#262626'};">🔔 Уведомления</h2>
                ${notifications.length === 0 ? `
                    <div style="text-align:center;padding:60px 20px;color:#8e8e8e;">
                        <div style="font-size:48px;margin-bottom:20px;">🔕</div>
                        <h3>Нет уведомлений</h3>
                    </div>
                ` : `
                    ${notifications.map(n => `
                        <div style="display:flex;align-items:center;gap:15px;padding:12px 15px;background:${isDarkMode ? '#2d2d2d' : 'white'};border:1px solid #dbdbdb;border-radius:12px;margin-bottom:8px;${n.is_read ? 'opacity:0.6;' : ''}">
                            ${n.profile_pic ?
                                `<img src="${getImageUrl(n.profile_pic)}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #0095f6;">` :
                                `<span style="font-size:28px;">👤</span>`
                            }
                            <div>
                                <div style="color:${isDarkMode ? 'white' : '#262626'};"><strong>${n.username}</strong> ${n.message}</div>
                                <div style="color:#8e8e8e;font-size:12px;">${n.formatted_date || new Date(n.created_at).toLocaleString()}</div>
                            </div>
                        </div>
                    `).join('')}
                `}
            </div>
        </div>
        ${renderBottomNav('notifications')}
    `;
    applyTheme();
}

// ==================== СООБЩЕНИЯ ====================
async function renderMessages() {
    if (!currentUser) {
        renderAuth();
        return;
    }

    const chats = await API.getChats(currentUser.id);

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>📸 Instagram</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div style="max-width:600px;margin:0 auto;">
                <h2 style="color:${isDarkMode ? 'white' : '#262626'};">💬 Сообщения</h2>
                <div id="chatList">
                    ${chats.length === 0 ? `
                        <div style="text-align:center;padding:60px 20px;color:#8e8e8e;">
                            <div style="font-size:48px;margin-bottom:20px;">💬</div>
                            <h3>Нет сообщений</h3>
                            <p>Найдите пользователя и напишите ему</p>
                        </div>
                    ` : `
                        ${chats.map(chat => `
                            <div style="display:flex;align-items:center;gap:15px;padding:12px 15px;background:${isDarkMode ? '#2d2d2d' : 'white'};border:1px solid #dbdbdb;border-radius:12px;margin-bottom:8px;cursor:pointer;position:relative;" onclick="openChat(${chat.chat_user_id})">
                                ${chat.profile_pic ?
                                    `<img src="${getImageUrl(chat.profile_pic)}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;border:2px solid #0095f6;">` :
                                    `<span style="font-size:32px;">👤</span>`
                                }
                                <div style="flex:1;">
                                    <div style="font-weight:600; color:${isDarkMode ? 'white' : '#262626'};">${chat.username}</div>
                                    <div style="color:#8e8e8e;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px;">
                                        ${chat.last_message || 'Напишите сообщение...'}
                                    </div>
                                </div>
                                ${chat.unread_count > 0 ? `
                                    <div style="background:#ed4956;color:white;border-radius:50%;padding:2px 8px;font-size:12px;min-width:20px;text-align:center;">
                                        ${chat.unread_count}
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    `}
                </div>
                <div id="chatWindow" style="display:none; margin-top:20px;">
                    <button onclick="closeChat()" style="background:none; border:none; color:#0095f6; font-weight:600; cursor:pointer; margin-bottom:10px;">
                        ← Назад
                    </button>
                    <div id="messagesContainer" style="max-height:400px; overflow-y:auto; padding:10px; background:${isDarkMode ? '#2d2d2d' : 'white'}; border-radius:12px; border:1px solid #dbdbdb;"></div>
                    <form id="messageForm" style="display:flex; gap:10px; margin-top:10px;">
                        <input type="text" id="messageInput" placeholder="Напишите сообщение..." style="flex:1; padding:10px; border:1px solid #dbdbdb; border-radius:25px; outline:none; font-size:14px; background:${isDarkMode ? '#2d2d2d' : 'white'}; color:${isDarkMode ? 'white' : '#262626'};">
                        <button type="submit" style="padding:10px 20px; background:#0095f6; color:white; border:none; border-radius:25px; font-weight:600; cursor:pointer;">Отправить</button>
                    </form>
                </div>
            </div>
        </div>
        ${renderBottomNav('messages')}
    `;
    applyTheme();

    window.openChat = async function(userId) {
        window.currentChatUserId = userId;
        const user = await API.getUser(userId);
        if (!user) return;

        document.getElementById('chatList').style.display = 'none';
        document.getElementById('chatWindow').style.display = 'block';

        const container = document.getElementById('messagesContainer');
        container.innerHTML = `
            <div style="text-align:center;padding:10px;font-weight:600;border-bottom:1px solid #efefef;margin-bottom:10px; color:${isDarkMode ? 'white' : '#262626'};">
                💬 ${user.username}
            </div>
            <div id="messagesList"></div>
        `;

        await loadMessages(userId);

        document.getElementById('messageForm').onsubmit = async function(e) {
            e.preventDefault();
            const input = document.getElementById('messageInput');
            const message = input.value.trim();
            if (!message) return;

            const result = await API.sendMessage({
                sender_id: currentUser.id,
                receiver_id: userId,
                message: message
            });

            if (result.success) {
                input.value = '';
                await loadMessages(userId);
                const container = document.getElementById('messagesContainer');
                container.scrollTop = container.scrollHeight;
            }
        };
    };

    window.closeChat = function() {
        window.currentChatUserId = null;
        document.getElementById('chatList').style.display = 'block';
        document.getElementById('chatWindow').style.display = 'none';
        renderMessages();
    };

    window.loadMessages = async function(userId) {
        window.currentChatUserId = userId;
        const messages = await API.getMessages(currentUser.id, userId);
        const container = document.getElementById('messagesList');
        if (!container) return;

        const otherUser = await API.getUser(userId);
        const currentUserInfo = await API.getUser(currentUser.id);

        container.innerHTML = messages.map(msg => {
            const isOwnMessage = Number(msg.sender_id) === Number(currentUser.id);
            const senderName = isOwnMessage ? currentUserInfo.username : otherUser.username;
            const messageId = msg.id;

            return `
                <div style="display:flex; flex-direction:column; align-items:${isOwnMessage ? 'flex-end' : 'flex-start'}; margin-bottom:12px; width:100%; position:relative;">
                    <div style="font-size:11px; color:#8e8e8e; margin-bottom:2px; padding:0 10px; display:flex; align-items:center; gap:8px;">
                        ${isOwnMessage ? 'Вы' : senderName}
                        ${isOwnMessage ? `
                            <button onclick='editChatMessage(${messageId}, ${msg.sender_id}, ${JSON.stringify(msg.message)})' style="background:none; border:none; color:#0095f6; cursor:pointer; font-size:14px; padding:0 4px;" title="Изменить сообщение">✏️</button>
                            <button onclick="deleteMessage(${messageId})" style="background:none; border:none; color:#ed4956; cursor:pointer; font-size:14px; padding:0 4px;" title="Удалить сообщение">🗑️</button>
                        ` : ''}
                    </div>
                    <div style="max-width:75%;padding:10px 15px;border-radius:18px;
                                background:${isOwnMessage ? '#0095f6' : (isDarkMode ? '#3d3d3d' : '#efefef')};
                                color:${isOwnMessage ? 'white' : (isDarkMode ? 'white' : '#262626')};
                                word-wrap:break-word;
                                border-bottom-${isOwnMessage ? 'right' : 'left'}-radius:4px;
                                position:relative;">
                        ${msg.message}
                        <div style="font-size:10px;color:${isOwnMessage ? 'rgba(255,255,255,0.7)' : '#8e8e8e'};margin-top:4px;text-align:${isOwnMessage ? 'right' : 'left'};">
                            ${msg.formatted_date || 'Только что'}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const messagesContainer = document.getElementById('messagesContainer');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    };

    window.editChatMessage = async function(messageId, senderId, oldMessage) {
        const newMessage = prompt('Изменить сообщение:', oldMessage);
        if (newMessage === null) return;
        const message = newMessage.trim();
        if (!message) {
            alert('Сообщение не может быть пустым');
            return;
        }
        const result = await API.editMessage(messageId, senderId, message);
        if (!result.success) {
            alert(result.error || 'Ошибка изменения сообщения');
            return;
        }
        await loadMessages(window.currentChatUserId);
    };

    window.deleteMessage = async function(messageId) {
        if (!confirm('Удалить это сообщение?')) return;
        const result = await API.deleteMessage(messageId);
        if (result.success) {
            if (window.currentChatUserId) {
                await loadMessages(window.currentChatUserId);
            } else {
                renderMessages();
            }
        } else {
            alert(result.error || 'Ошибка при удалении сообщения');
        }
    };
}

// ==================== АДМИНКА (с управлением админами) ====================
async function renderAdmin() {
    if (!currentUser || !currentUser.is_admin) {
        navigateTo('home');
        return;
    }

    const users = await API.getUsers();
    const posts = await API.getPosts();
    const comments = await API.getAllComments();
    const admins = await API.getAdminList();
    const isSuperAdmin = currentUser.is_super_admin === 1;

    document.getElementById('app').innerHTML = `
        <nav class="navbar">
            <div class="nav-container">
                <div class="nav-left"><h1>⚙️ Админ</h1></div>
                <div class="nav-right">
                    <button class="theme-toggle" onclick="toggleTheme()" style="background:none; border:none; font-size:22px; cursor:pointer; margin-right:10px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">
                        ${isDarkMode ? '☀️' : '🌙'}
                    </button>
                    <button class="nav-link" onclick="navigateTo('home')" style="font-size:24px; transition:all 0.3s; border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;" onmouseover="this.style.background='rgba(0,0,0,0.05)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">🏠</button>
                    <button class="logout-btn" onclick="logout()" title="Выйти" style="background:none; border:none; font-size:24px; cursor:pointer; color:#ed4956; padding:6px 10px; border-radius:50%; transition:all 0.3s; display:flex; align-items:center; justify-content:center; width:40px; height:40px;" onmouseover="this.style.background='rgba(237,73,86,0.1)';this.style.transform='scale(1.1)'" onmouseout="this.style.background='none';this.style.transform='scale(1)'">✕</button>
                </div>
            </div>
        </nav>
        <div class="container">
            <div class="admin-panel" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'};">
                
                ${isSuperAdmin ? `
                    <h2>👑 Управление админами</h2>
                    <div class="admin-section">
                        <div style="overflow-x:auto; margin-bottom:15px;">
                            <table class="admin-table">
                                <thead><tr>
                                    <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">ID</th>
                                    <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Username</th>
                                    <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Полное имя</th>
                                    <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Статус</th>
                                    <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Действия</th>
                                </tr></thead>
                                <tbody id="adminsTable"></tbody>
                            </table>
                        </div>
                        <div>
                            <h4 style="margin-bottom:10px;">Выдать права админа пользователю</h4>
                            <div style="display:flex; gap:10px; flex-wrap:wrap;">
                                <select id="userToMakeAdmin" style="padding:10px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; background:${isDarkMode ? '#2d2d2d' : 'white'}; color:${isDarkMode ? 'white' : '#262626'}; flex:1; min-width:200px;">
                                    <option value="">Выберите пользователя...</option>
                                    ${users.filter(u => u.is_admin === 0 && u.is_super_admin === 0).map(u => `
                                        <option value="${u.id}">${u.username} (${u.full_name || ''})</option>
                                    `).join('')}
                                </select>
                                <button onclick="makeAdmin()" style="padding:10px 20px; background:#0095f6; color:white; border:none; border-radius:10px; font-weight:600; cursor:pointer;">➕ Выдать права</button>
                            </div>
                        </div>
                    </div>
                ` : `
                    <div style="background:${isDarkMode ? '#1a2a3a' : '#e3f2fd'}; padding:15px; border-radius:10px; margin-bottom:20px; border-left:4px solid #0095f6;">
                        <p style="color:${isDarkMode ? '#90caf9' : '#0d47a1'}; margin:0;">
                            👑 Вы обычный администратор. Для управления правами других администраторов обратитесь к супер-админу.
                        </p>
                    </div>
                `}

                <h2>👥 Пользователи</h2>
                <div class="admin-section">
                    <div class="admin-action-buttons">
                        <button class="admin-btn danger" onclick="deleteAllUsers()">🗑️ Удалить все аккаунты (кроме админа)</button>
                        <button class="admin-btn warning" onclick="deleteEverything()">💣 Удалить ВСЁ (кроме админа)</button>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">ID</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Фото</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Username</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Полное имя</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Админ</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Действия</th>
                            </tr></thead>
                            <tbody id="usersTable"></tbody>
                        </table>
                    </div>
                </div>

                <h2>📸 Все посты</h2>
                <div class="admin-section">
                    <div class="admin-action-buttons">
                        <button class="admin-btn delete" onclick="deleteAllPosts()">🗑️ Удалить все посты</button>
                    </div>
                    <div class="posts-grid" id="adminPosts"></div>
                </div>

                <h2>💬 Все комментарии</h2>
                <div class="admin-section">
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">ID</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Пользователь</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Пост</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Комментарий</th>
                                <th style="color:${isDarkMode ? '#aaa' : '#8e8e8e'};">Действия</th>
                            </tr></thead>
                            <tbody id="commentsTable"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('admin')}
    `;
    applyTheme();

    // Заполняем таблицу админов (только для супер-админа)
    if (isSuperAdmin) {
        const adminsTable = document.getElementById('adminsTable');
        if (adminsTable) {
            admins.forEach(admin => {
                const isSuper = admin.is_super_admin === 1;
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${admin.id}</td>
                    <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${admin.username} ${isSuper ? '👑' : ''}</td>
                    <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${admin.full_name}</td>
                    <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${isSuper ? '👑 Супер-админ' : '✅ Админ'}</td>
                    <td>
                        ${!isSuper ? `
                            <button class="admin-btn delete" onclick="removeAdmin(${admin.id})">🚫 Забрать права</button>
                        ` : '🔒 Нельзя изменить'}
                    </td>
                `;
                adminsTable.appendChild(row);
            });
        }
    }

    // Заполняем таблицу пользователей
    const usersTable = document.getElementById('usersTable');
    users.forEach(user => {
        let userPhoto = '';
        if (user.profile_pic) {
            userPhoto = `<img src="${getImageUrl(user.profile_pic)}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #0095f6;">`;
        } else {
            userPhoto = `<span style="font-size:28px;">👤</span>`;
        }

        if (user.is_super_admin === 1) return;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${user.id}</td>
            <td>${userPhoto}</td>
            <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${user.username}</td>
            <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${user.full_name}</td>
            <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${user.is_admin ? '✅' : '❌'}</td>
            <td>
                ${!user.is_admin ? `
                    <button class="admin-btn delete" onclick="deleteUser(${user.id})">🗑️ Удалить</button>
                    <button class="admin-btn edit" onclick="openEditUserModal(${user.id}, '${user.username}', '${user.full_name}', '${user.bio || ''}')">✏️ Ред.</button>
                ` : `
                    <button class="admin-btn delete" onclick="deleteUser(${user.id})">🗑️ Удалить</button>
                    <button class="admin-btn edit" onclick="openEditUserModal(${user.id}, '${user.username}', '${user.full_name}', '${user.bio || ''}')">✏️ Ред.</button>
                `}
            </td>
        `;
        usersTable.appendChild(row);
    });

    // Заполняем посты
    const postsContainer = document.getElementById('adminPosts');
    if (posts.length === 0) {
        postsContainer.innerHTML = '<p style="color:#8e8e8e;text-align:center;padding:30px;">📭 Нет постов</p>';
    } else {
        posts.forEach(post => {
            const div = document.createElement('div');
            div.className = 'admin-post-card';
            div.style.background = isDarkMode ? '#2d2d2d' : 'white';
            div.style.cursor = 'pointer';
            div.style.transition = 'all 0.3s ease';
            div.onclick = function() { openPostModal(post.id); };
            div.innerHTML = `
                <img src="${getImageUrl(post.image)}" style="width:100%; height:200px; object-fit:cover; border-radius:8px 8px 0 0;">
                <div class="admin-post-info" style="padding:12px 14px;">
                    <p style="color:${isDarkMode ? '#ddd' : '#262626'}; margin-bottom:4px; font-size:12px; color:#8e8e8e;">
                        <strong>ID:</strong> #${post.id}
                    </p>
                    <p style="color:${isDarkMode ? '#ddd' : '#262626'}; margin-bottom:4px;"><strong>Автор:</strong> ${post.username}</p>
                    <p style="color:${isDarkMode ? '#ddd' : '#262626'}; margin-bottom:8px; font-size:13px;"><strong>Описание:</strong> ${post.caption || '(без описания)'}</p>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="admin-btn edit" onclick="event.stopPropagation();editPost(${post.id}, '${post.caption || ''}')" style="font-size:11px;">✏️ Ред.</button>
                        <button class="admin-btn success" onclick="event.stopPropagation();changePostImage(${post.id})" style="font-size:11px;">🖼️ Фото</button>
                        <button class="admin-btn delete" onclick="event.stopPropagation();deletePost(${post.id})" style="font-size:11px;">🗑️ Удалить</button>
                    </div>
                    <div style="margin-top:8px; font-size:11px; color:#8e8e8e;">
                        ❤️ ${post.like_count} | 💬 ${post.comment_count} | ${post.formatted_date || 'Только что'}
                    </div>
                </div>
            `;
            postsContainer.appendChild(div);
        });
    }

    // Заполняем комментарии
    const commentsTable = document.getElementById('commentsTable');
    if (comments.length === 0) {
        commentsTable.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#8e8e8e;padding:30px;">💬 Нет комментариев</td></tr>';
    } else {
        comments.forEach(comment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${comment.id}</td>
                <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${comment.username}</td>
                <td style="color:${isDarkMode ? '#ddd' : '#262626'};">#${comment.post_id}</td>
                <td style="color:${isDarkMode ? '#ddd' : '#262626'};">${comment.comment}</td>
                <td>
                    <button class="admin-btn edit" onclick="editComment(${comment.id}, '${comment.comment}')" style="margin-right:4px;">✏️</button>
                    <button class="admin-btn delete" onclick="deleteComment(${comment.id})">🗑️</button>
                </td>
            `;
            commentsTable.appendChild(row);
        });
    }
}

// ==================== ФУНКЦИИ УПРАВЛЕНИЯ АДМИНАМИ ====================

window.makeAdmin = async function() {
    const select = document.getElementById('userToMakeAdmin');
    const userId = select.value;
    
    if (!userId) {
        alert('Выберите пользователя!');
        return;
    }
    
    if (!confirm('Выдать права администратора этому пользователю?')) return;
    
    const result = await API.makeAdmin({
        user_id: userId,
        admin_id: currentUser.id
    });
    
    if (result.success) {
        alert('✅ Права админа выданы!');
        renderAdmin();
    } else {
        alert('❌ Ошибка: ' + (result.error || 'Неизвестная ошибка'));
    }
};

window.removeAdmin = async function(userId) {
    if (!confirm('Забрать права администратора у этого пользователя?')) return;
    
    const result = await API.removeAdmin({
        user_id: userId,
        admin_id: currentUser.id
    });
    
    if (result.success) {
        alert('✅ Права админа забраны!');
        renderAdmin();
    } else {
        alert('❌ Ошибка: ' + (result.error || 'Неизвестная ошибка'));
    }
};

// ==================== РЕДАКТИРОВАНИЕ ПОЛЬЗОВАТЕЛЯ АДМИНОМ ====================
window.openEditUserModal = function(userId, username, fullName, bio) {
    const modal = document.getElementById('editUserModal');
    if (!modal) {
        const modalHtml = `
            <div id="editUserModal" class="modal">
                <div class="modal-content" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'}; border-radius:16px; padding:30px; max-width:450px; margin:10% auto; box-shadow:0 24px 64px rgba(0,0,0,0.2);">
                    <span class="close" onclick="closeEditUserModal()" style="color:${isDarkMode ? 'white' : '#8e8e8e'}; font-size:28px; cursor:pointer; float:right; background:none; border:none; padding:0 4px;">&times;</span>
                    <h3 style="margin-bottom:20px; color:${isDarkMode ? 'white' : '#262626'};">✏️ Редактировать пользователя</h3>
                    <form id="editUserForm">
                        <input type="hidden" id="editUserId">
                        <input type="text" id="editUsername" placeholder="Имя пользователя" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="text" id="editFullName" placeholder="Полное имя" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="password" id="editPassword" placeholder="Новый пароль (оставьте пустым, чтобы не менять)" style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <textarea id="editBio" placeholder="О себе..." rows="3" style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box; resize:vertical; font-family:inherit;">${bio || ''}</textarea>
                        <div style="font-size:12px; color:#8e8e8e; text-align:center; margin-bottom:12px;">
                            ⚠️ Пароль меняется только если вы его заполнили
                        </div>
                        <button type="submit" style="width:100%; padding:14px; background:#0095f6; color:white; border:none; border-radius:10px; font-size:16px; font-weight:600; cursor:pointer; transition:all 0.3s;">💾 Сохранить изменения</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.getElementById('editUserForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const id = document.getElementById('editUserId').value;
            const username = document.getElementById('editUsername').value.trim();
            const full_name = document.getElementById('editFullName').value.trim();
            const bio = document.getElementById('editBio').value.trim();
            const password = document.getElementById('editPassword').value.trim();
            
            if (!username) {
                alert('Имя пользователя не может быть пустым!');
                return;
            }
            if (!full_name) {
                alert('Полное имя не может быть пустым!');
                return;
            }

            const data = {
                username: username,
                full_name: full_name,
                bio: bio
            };
            
            if (password && password.length > 0) {
                if (password.length < 4) {
                    alert('Пароль должен содержать минимум 4 символа!');
                    return;
                }
                data.password = password;
            }

            const result = await API.updateUser(id, data);

            if (result.success) {
                closeEditUserModal();
                renderAdmin();
                alert('✅ Пользователь обновлён!');
            } else {
                alert('Ошибка при обновлении пользователя: ' + (result.error || 'Неизвестная ошибка'));
            }
        });
    }

    document.getElementById('editUserId').value = userId;
    document.getElementById('editUsername').value = username;
    document.getElementById('editFullName').value = fullName;
    document.getElementById('editBio').value = bio || '';
    document.getElementById('editPassword').value = '';
    document.getElementById('editUserModal').style.display = 'block';
};

window.closeEditUserModal = function() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.style.display = 'none';
    }
};

// ==================== АДМИН ФУНКЦИИ ====================
window.deleteUser = async function(id) {
    if (confirm('Удалить этого пользователя?')) {
        await API.deleteUser(id);
        renderAdmin();
    }
};

window.deletePost = async function(id) {
    if (confirm('Удалить этот пост?')) {
        await API.deletePost(id);
        renderAdmin();
    }
};

window.deleteAllPosts = async function() {
    if (confirm('Удалить все посты (кроме ваших)?')) {
        await API.deleteAllPosts(currentUser.id);
        renderAdmin();
    }
};

window.deleteAllUsers = async function() {
    if (confirm('Удалить все аккаунты (кроме админа)? Это действие необратимо!')) {
        await API.deleteAllUsers(currentUser.id);
        renderAdmin();
    }
};

window.deleteEverything = async function() {
    if (confirm('Удалить ВСЁ (посты + аккаунты, кроме админа)? Это действие необратимо!')) {
        await API.deleteEverything(currentUser.id);
        renderAdmin();
    }
};

window.openEditModal = function(id, username, fullName) {
    const modal = document.getElementById('editModal');
    if (!modal) {
        const modalHtml = `
            <div id="editModal" class="modal">
                <div class="modal-content" style="background:${isDarkMode ? '#1a1a1a' : 'white'}; color:${isDarkMode ? 'white' : '#262626'}; border-radius:16px; padding:30px; max-width:450px; margin:10% auto; box-shadow:0 24px 64px rgba(0,0,0,0.2);">
                    <span class="close" onclick="closeModal()" style="color:${isDarkMode ? 'white' : '#8e8e8e'}; font-size:28px; cursor:pointer; float:right; background:none; border:none; padding:0 4px;">&times;</span>
                    <h3 style="margin-bottom:20px; color:${isDarkMode ? 'white' : '#262626'};">✏️ Редактировать пользователя</h3>
                    <form id="editUserForm">
                        <input type="hidden" id="editUserId">
                        <input type="text" id="editUsername" placeholder="Username" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="text" id="editFullName" placeholder="Полное имя" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:12px; box-sizing:border-box;">
                        <input type="password" id="editPassword" placeholder="Новый пароль" required style="width:100%; padding:12px 16px; border:2px solid ${isDarkMode ? '#444' : '#e9ecef'}; border-radius:10px; font-size:14px; background:${isDarkMode ? '#2d2d2d' : '#f8f9fa'}; color:${isDarkMode ? 'white' : '#262626'}; margin-bottom:16px; box-sizing:border-box;">
                        <button type="submit" style="width:100%; padding:14px; background:#0095f6; color:white; border:none; border-radius:10px; font-size:16px; font-weight:600; cursor:pointer; transition:all 0.3s;">💾 Сохранить</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.getElementById('editUserForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            const id = document.getElementById('editUserId').value;
            const username = document.getElementById('editUsername').value;
            const full_name = document.getElementById('editFullName').value;
            const password = document.getElementById('editPassword').value;

            await API.updateUser(id, { username, full_name, password });
            closeModal();
            renderAdmin();
        });
    }

    document.getElementById('editUserId').value = id;
    document.getElementById('editUsername').value = username;
    document.getElementById('editFullName').value = fullName;
    document.getElementById('editModal').style.display = 'block';
};

window.closeModal = function() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.style.display = 'none';
    }
};

// ==================== ВЫХОД ====================
function logout() {
    if (confirm('Вы уверены, что хотите выйти?')) {

        stopPermissionSync();

        currentUser = null;

        localStorage.removeItem('instagram_user');

        renderAuth();
    }
}

// ==================== ЗАПУСК ====================
const savedUser = localStorage.getItem('instagram_user');

if (savedUser) {
    try {
        currentUser = JSON.parse(savedUser);

        startPermissionSync();

        renderHome();
    } catch {
        renderAuth();
    }
} else {
    renderAuth();
}