require('dotenv').config();
const { Pool } = require('pg');
const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5501;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'images';

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY);

async function uploadToSupabase(file, folder) {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${Date.now()}_${safeName}`;

    const { error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false
        });

    if (error) {
        throw new Error(error.message);
    }

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
}

// ============ PostgreSQL CONNECTION ============
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

// ============ CORS ============
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// ============ MIDDLEWARE ============
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// ============ UPLOADS ============
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}
app.use('/uploads', express.static('uploads'));

// ============ MULTER ============
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ============ ФОРМАТИРОВАНИЕ ДАТЫ ============
function formatDate(dateStr) {
    if (!dateStr) return 'Только что';
    const date = new Date(dateStr);
    const uzbekDate = new Date(date.getTime() + 5 * 60 * 60 * 1000);
    const now = new Date();
    const uzbekNow = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const diff = uzbekNow - uzbekDate;
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diff / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diff / (1000 * 60));
    
    if (diffMinutes < 1) return 'Только что';
    if (diffHours < 1) return diffMinutes + ' минут назад';
    if (diffDays < 1) return 'Сегодня в ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (diffDays === 1) return 'Вчера в ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (diffDays < 7) {
        const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        return days[uzbekDate.getDay()] + ' в ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }
    return uzbekDate.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' }) + 
           ' в ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function formatMessageDate(dateStr) {
    if (!dateStr) return 'Только что';
    const date = new Date(dateStr);
    const uzbekDate = new Date(date.getTime() + 5 * 60 * 60 * 1000);
    const now = new Date();
    const uzbekNow = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const diff = uzbekNow - uzbekDate;
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diff / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diff / (1000 * 60));
    
    if (diffMinutes < 1) return 'Только что';
    if (diffHours < 1) return diffMinutes + ' минут назад';
    if (diffDays < 1) return 'Сегодня ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (diffDays === 1) return 'Вчера ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (diffDays < 7) {
        const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        return days[uzbekDate.getDay()] + ' ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }
    return uzbekDate.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + 
           ' ' + uzbekDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function getImageUrl(image) {
    if (!image) return '';
    if (image.startsWith('http://') || image.startsWith('https://')) {
        return image;
    }
    return `/uploads/${image}`;
}

// ============ DATABASE INITIALIZATION ============
async function initDatabase() {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                full_name TEXT,
                bio TEXT,
                profile_pic TEXT,
                is_admin INTEGER DEFAULT 0,
                is_super_admin INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
await client.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS is_super_admin INTEGER DEFAULT 0
`);
        await client.query(`
            CREATE TABLE IF NOT EXISTS posts (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                image TEXT NOT NULL,
                caption TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS likes (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                post_id INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
                UNIQUE(user_id, post_id)
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS comments (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                post_id INTEGER NOT NULL,
                comment TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS followers (
                id SERIAL PRIMARY KEY,
                follower_id INTEGER NOT NULL,
                following_id INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE(follower_id, following_id)
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                sender_id INTEGER NOT NULL,
                receiver_id INTEGER NOT NULL,
                message TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                type TEXT NOT NULL,
                from_user_id INTEGER NOT NULL,
                post_id INTEGER,
                message TEXT,
                is_read INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
            )
        `);

        // Создаем супер-админа
        const superAdminCheck = await client.query("SELECT * FROM users WHERE username = 'super_admin'");
        if (superAdminCheck.rows.length === 0) {
            const hashedPassword = bcrypt.hashSync('12345678M', 10);
            await client.query(
                `INSERT INTO users (username, password, full_name, is_admin, is_super_admin) 
                 VALUES ($1, $2, $3, $4, $5)`,
                ['super_admin', hashedPassword, 'Super Administrator', 1, 1]
            );
            console.log('✅ Супер-админ создан: super_admin / 12345678M');
        }

        // Создаем обычного админа
        const adminCheck = await client.query("SELECT * FROM users WHERE username = 'admin' AND is_super_admin = 0");
        if (adminCheck.rows.length === 0) {
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            await client.query(
                `INSERT INTO users (username, password, full_name, is_admin, is_super_admin) 
                 VALUES ($1, $2, $3, $4, $5)`,
                ['admin', hashedPassword, 'Administrator', 1, 0]
            );
            console.log('✅ Админ создан: admin / admin123');
        }

        console.log('✅ PostgreSQL база данных готова');
    } catch (err) {
        console.error('❌ Ошибка инициализации базы данных:', err);
    } finally {
        client.release();
    }
}

// ============ API РОУТЫ ============

// ===== AUTH =====
app.post('/api/register', async (req, res) => {
    const { username, password, full_name } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Имя пользователя и пароль обязательны' });
    }

    try {
        const userCheck = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        if (userCheck.rows.length > 0) {
            return res.status(400).json({ error: 'Пользователь уже существует' });
        }
        
        const hashedPassword = bcrypt.hashSync(password, 10);
        const result = await pool.query(
            `INSERT INTO users (username, password, full_name) VALUES ($1, $2, $3) RETURNING id`,
            [username, hashedPassword, full_name || username]
        );
        res.json({ success: true, message: 'Регистрация успешна!', user_id: result.rows[0].id });
    } catch (err) {
        console.error('❌ Ошибка регистрации:', err);
        res.status(500).json({ error: 'Ошибка регистрации' });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Имя пользователя и пароль обязательны' });
    }

    try {
        const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверные данные' });
        }
        
        const user = result.rows[0];
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Неверные данные' });
        }
        
        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                bio: user.bio || '',
                profile_pic: user.profile_pic || '',
                is_admin: user.is_admin || 0,
                is_super_admin: user.is_super_admin || 0
            }
        });
    } catch (err) {
        console.error('❌ Ошибка входа:', err);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ===== POSTS =====
app.get('/api/posts', async (req, res) => {
    const userId = req.query.user_id;
    const currentUserId = req.query.current_user_id;
    const likeCheckId = currentUserId || userId;
    
    try {
        let query = `
            SELECT p.*, u.username, u.full_name, u.profile_pic,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
        `;

        if (likeCheckId) {
            query += `, EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = $1) as user_liked`;
            query += ` FROM posts p JOIN users u ON p.user_id = u.id`;
            if (userId) {
                query += ` WHERE p.user_id = $2`;
            }
            query += ` ORDER BY p.created_at DESC`;
            
            const params = [likeCheckId];
            if (userId) params.push(userId);
            
            const result = await pool.query(query, params);
            const postsWithDate = result.rows.map(post => ({
                ...post,
                formatted_date: formatDate(post.created_at)
            }));
            res.json(postsWithDate || []);
        } else {
            query += `, 0 as user_liked FROM posts p JOIN users u ON p.user_id = u.id`;
            if (userId) {
                query += ` WHERE p.user_id = $1`;
            }
            query += ` ORDER BY p.created_at DESC`;
            
            const params = userId ? [userId] : [];
            const result = await pool.query(query, params);
            const postsWithDate = result.rows.map(post => ({
                ...post,
                formatted_date: formatDate(post.created_at)
            }));
            res.json(postsWithDate || []);
        }
    } catch (err) {
        console.error('❌ Ошибка получения постов:', err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/posts', upload.single('image'), async (req, res) => {
    const { user_id, caption } = req.body;

    if (!req.file) {
        return res.status(400).json({ error: 'Изображение обязательно' });
    }

    try {
        const imageUrl = await uploadToSupabase(req.file, 'posts');
        const result = await pool.query(
            `INSERT INTO posts (user_id, image, caption) VALUES ($1, $2, $3) RETURNING id`,
            [user_id, imageUrl, caption || '']
        );
        res.json({
            success: true,
            message: 'Пост создан',
            post_id: result.rows[0].id,
            image: imageUrl
        });
    } catch (err) {
        console.error('❌ Ошибка создания поста:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/posts/:id', async (req, res) => {
    const id = req.params.id;
    const { caption } = req.body;
    
    try {
        await pool.query("UPDATE posts SET caption = $1 WHERE id = $2", [caption, id]);
        res.json({ success: true, message: 'Пост обновлен' });
    } catch (err) {
        console.error('❌ Ошибка обновления поста:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/posts/:id/image', upload.single('image'), async (req, res) => {
    const id = req.params.id;
    
    if (!req.file) {
        return res.status(400).json({ error: 'Изображение обязательно' });
    }
    
    try {
        const imageUrl = await uploadToSupabase(req.file, 'posts');
        await pool.query("UPDATE posts SET image = $1 WHERE id = $2", [imageUrl, id]);
        res.json({ success: true, message: 'Изображение обновлено', image: imageUrl });
    } catch (err) {
        console.error('❌ Ошибка обновления изображения:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/post/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await pool.query("DELETE FROM posts WHERE id = $1", [id]);
        res.json({ success: true, message: 'Пост удален' });
    } catch (err) {
        console.error('❌ Ошибка удаления поста:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== PROFILE PHOTO =====
app.put('/api/user/:id/photo', upload.single('profile_pic'), async (req, res) => {
    const id = req.params.id;

    if (!req.file) {
        return res.status(400).json({ error: 'Изображение обязательно' });
    }

    try {
        const profilePicUrl = await uploadToSupabase(req.file, `profiles/${id}`);
        await pool.query("UPDATE users SET profile_pic = $1 WHERE id = $2", [profilePicUrl, id]);
        res.json({
            success: true,
            message: 'Фото профиля обновлено',
            profile_pic: profilePicUrl
        });
    } catch (err) {
        console.error('❌ Ошибка обновления фото профиля:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== LIKES =====
app.post('/api/like', async (req, res) => {
    const { user_id, post_id } = req.body;

    try {
        const likeCheck = await pool.query("SELECT * FROM likes WHERE user_id = $1 AND post_id = $2", [user_id, post_id]);
        
        if (likeCheck.rows.length > 0) {
            await pool.query("DELETE FROM likes WHERE user_id = $1 AND post_id = $2", [user_id, post_id]);
            const countResult = await pool.query("SELECT COUNT(*) as count FROM likes WHERE post_id = $1", [post_id]);
            res.json({ status: 'unliked', like_count: parseInt(countResult.rows[0].count) });
        } else {
            await pool.query("INSERT INTO likes (user_id, post_id) VALUES ($1, $2)", [user_id, post_id]);
            const countResult = await pool.query("SELECT COUNT(*) as count FROM likes WHERE post_id = $1", [post_id]);
            
            const postResult = await pool.query("SELECT user_id FROM posts WHERE id = $1", [post_id]);
            if (postResult.rows.length > 0 && postResult.rows[0].user_id != user_id) {
                const userResult = await pool.query("SELECT username FROM users WHERE id = $1", [user_id]);
                await pool.query(
                    `INSERT INTO notifications (user_id, type, from_user_id, post_id, message) 
                     VALUES ($1, $2, $3, $4, $5)`,
                    [postResult.rows[0].user_id, 'like', user_id, post_id, `${userResult.rows[0].username} лайкнул ваш пост`]
                );
            }
            res.json({ status: 'liked', like_count: parseInt(countResult.rows[0].count) });
        }
    } catch (err) {
        console.error('❌ Ошибка лайка:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== COMMENTS =====
app.post('/api/comment', async (req, res) => {
    const { user_id, post_id, comment } = req.body;

    console.log('📝 Получен комментарий:', { user_id, post_id, comment });

    if (!user_id || !post_id || !comment) {
        return res.status(400).json({ 
            status: 'error', 
            error: 'Не все данные переданы' 
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO comments (user_id, post_id, comment) VALUES ($1, $2, $3) RETURNING id`,
            [user_id, post_id, comment]
        );
        
        const userResult = await pool.query("SELECT username FROM users WHERE id = $1", [user_id]);
        
        const postResult = await pool.query("SELECT user_id FROM posts WHERE id = $1", [post_id]);
        if (postResult.rows.length > 0 && postResult.rows[0].user_id != user_id) {
            await pool.query(
                `INSERT INTO notifications (user_id, type, from_user_id, post_id, message) 
                 VALUES ($1, $2, $3, $4, $5)`,
                [postResult.rows[0].user_id, 'comment', user_id, post_id, `${userResult.rows[0].username} прокомментировал ваш пост: ${comment.substring(0, 30)}...`]
            );
        }
        
        res.json({
            status: 'success',
            username: userResult.rows[0].username,
            comment: comment,
            comment_id: result.rows[0].id,
            user_id: user_id
        });
    } catch (err) {
        console.error('❌ Ошибка комментария:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/comments/:post_id', async (req, res) => {
    const post_id = req.params.post_id;
    try {
        const result = await pool.query(`
            SELECT c.*, u.username, u.profile_pic
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.post_id = $1
            ORDER BY c.created_at DESC
        `, [post_id]);
        
        const commentsWithDate = result.rows.map(comment => ({
            ...comment,
            formatted_date: formatDate(comment.created_at)
        }));
        
        res.json(commentsWithDate || []);
    } catch (err) {
        console.error('❌ Ошибка получения комментариев:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/comments/:id', async (req, res) => {
    const id = req.params.id;
    const { comment } = req.body;
    
    if (!comment) {
        return res.status(400).json({ error: 'Комментарий не может быть пустым' });
    }
    
    try {
        const result = await pool.query("UPDATE comments SET comment = $1 WHERE id = $2", [comment, id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Комментарий не найден' });
        }
        res.json({ success: true, message: 'Комментарий обновлен' });
    } catch (err) {
        console.error('❌ Ошибка обновления комментария:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/comment/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await pool.query("DELETE FROM comments WHERE id = $1", [id]);
        res.json({ success: true, message: 'Комментарий удален' });
    } catch (err) {
        console.error('❌ Ошибка удаления комментария:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== FOLLOW =====
app.post('/api/follow', async (req, res) => {
    const { follower_id, following_id } = req.body;
    if (follower_id == following_id) {
        return res.status(400).json({ error: 'Нельзя подписаться на себя' });
    }

    try {
        const followCheck = await pool.query(
            "SELECT * FROM followers WHERE follower_id = $1 AND following_id = $2",
            [follower_id, following_id]
        );
        
        if (followCheck.rows.length > 0) {
            await pool.query(
                "DELETE FROM followers WHERE follower_id = $1 AND following_id = $2",
                [follower_id, following_id]
            );
            const countResult = await pool.query(
                "SELECT COUNT(*) as count FROM followers WHERE following_id = $1",
                [following_id]
            );
            res.json({ status: 'unfollowed', follower_count: parseInt(countResult.rows[0].count) });
        } else {
            await pool.query(
                "INSERT INTO followers (follower_id, following_id) VALUES ($1, $2)",
                [follower_id, following_id]
            );
            const countResult = await pool.query(
                "SELECT COUNT(*) as count FROM followers WHERE following_id = $1",
                [following_id]
            );
            
            const userResult = await pool.query("SELECT username FROM users WHERE id = $1", [follower_id]);
            await pool.query(
                `INSERT INTO notifications (user_id, type, from_user_id, message) 
                 VALUES ($1, $2, $3, $4)`,
                [following_id, 'follow', follower_id, `${userResult.rows[0].username} подписался на вас`]
            );
            res.json({ status: 'followed', follower_count: parseInt(countResult.rows[0].count) });
        }
    } catch (err) {
        console.error('❌ Ошибка подписки:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/is-following', async (req, res) => {
    const { follower_id, following_id } = req.query;
    try {
        const result = await pool.query(
            "SELECT * FROM followers WHERE follower_id = $1 AND following_id = $2",
            [follower_id, following_id]
        );
        res.json({ is_following: result.rows.length > 0 });
    } catch (err) {
        console.error('❌ Ошибка проверки подписки:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== USER =====
app.get('/api/user/:id', async (req, res) => {
    const id = req.params.id;

    // Запрещаем кэшировать данные пользователя
    res.set(
        'Cache-Control',
        'no-store, no-cache, must-revalidate, proxy-revalidate'
    );

    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    try {
        const userResult = await pool.query(`
            SELECT id, username, full_name, bio, profile_pic, is_admin, is_super_admin, created_at
            FROM users WHERE id = $1
        `, [id]);
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        const user = userResult.rows[0];
        const postsResult = await pool.query("SELECT COUNT(*) as count FROM posts WHERE user_id = $1", [id]);
        const followersResult = await pool.query("SELECT COUNT(*) as count FROM followers WHERE following_id = $1", [id]);
        const followingResult = await pool.query("SELECT COUNT(*) as count FROM followers WHERE follower_id = $1", [id]);
        
        res.json({
            ...user,
            post_count: parseInt(postsResult.rows[0].count) || 0,
            follower_count: parseInt(followersResult.rows[0].count) || 0,
            following_count: parseInt(followingResult.rows[0].count) || 0
        });
    } catch (err) {
        console.error('❌ Ошибка получения пользователя:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== USER UPDATE =====
app.put('/api/user/:id', async (req, res) => {
    const id = req.params.id;
    const { username, full_name, bio, password } = req.body;
    const isAdmin = req.headers['x-admin'] === 'true';
    
    try {
        console.log('📝 Обновление пользователя:', { id, username, full_name, bio, password: password ? '****' : 'не меняется', isAdmin });
        
        if (username) {
            const checkUser = await pool.query(
                "SELECT id FROM users WHERE username = $1 AND id != $2",
                [username, id]
            );
            if (checkUser.rows.length > 0) {
                return res.status(400).json({ error: 'Имя пользователя уже занято' });
            }
        }
        
        let query = "UPDATE users SET username = $1, full_name = $2, bio = $3";
        let params = [username, full_name, bio || ''];
        let paramIndex = 4;
        
        if (password && password.trim() !== '') {
            query += `, password = $${paramIndex}`;
            params.push(bcrypt.hashSync(password, 10));
            paramIndex++;
        }
        
        if (isAdmin) {
            query += ` WHERE id = $${paramIndex}`;
        } else {
            query += ` WHERE id = $${paramIndex} AND is_admin = 0`;
        }
        params.push(id);
        
        await pool.query(query, params);
        console.log('✅ Пользователь обновлен');
        res.json({ success: true, message: 'Пользователь обновлен' });
    } catch (err) {
        console.error('❌ Ошибка обновления пользователя:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/user/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await pool.query("DELETE FROM users WHERE id = $1 AND is_admin = 0", [id]);
        res.json({ success: true, message: 'Пользователь удален' });
    } catch (err) {
        console.error('❌ Ошибка удаления пользователя:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== ADMIN RIGHTS MANAGEMENT =====

// Получить всех админов
app.get('/api/admin-list', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, username, full_name, is_admin, is_super_admin, created_at 
            FROM users 
            WHERE is_admin = 1
            ORDER BY is_super_admin DESC, created_at ASC
        `);
        res.json(result.rows || []);
    } catch (err) {
        console.error('❌ Ошибка получения списка админов:', err);
        res.status(500).json({ error: err.message });
    }
});

// Дать права админа (только супер-админ)
app.post('/api/make-admin', async (req, res) => {
    const { user_id, admin_id } = req.body;
    
    try {
        const adminCheck = await pool.query(
            "SELECT is_super_admin FROM users WHERE id = $1",
            [admin_id]
        );
        
        if (adminCheck.rows.length === 0 || adminCheck.rows[0].is_super_admin !== 1) {
            return res.status(403).json({ error: 'Только супер-админ может выдавать права' });
        }
        
        const userCheck = await pool.query(
            "SELECT id, is_admin FROM users WHERE id = $1",
            [user_id]
        );
        
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        if (userCheck.rows[0].is_admin === 1) {
            return res.status(400).json({ error: 'Пользователь уже является админом' });
        }
        
        await pool.query(
            "UPDATE users SET is_admin = 1 WHERE id = $1",
            [user_id]
        );
        
        res.json({ success: true, message: 'Права админа выданы' });
    } catch (err) {
        console.error('❌ Ошибка выдачи прав админа:', err);
        res.status(500).json({ error: err.message });
    }
});

// Забрать права админа (только супер-админ)
app.post('/api/remove-admin', async (req, res) => {
    const { user_id, admin_id } = req.body;
    
    try {
        const adminCheck = await pool.query(
            "SELECT is_super_admin FROM users WHERE id = $1",
            [admin_id]
        );
        
        if (adminCheck.rows.length === 0 || adminCheck.rows[0].is_super_admin !== 1) {
            return res.status(403).json({ error: 'Только супер-админ может забирать права' });
        }
        
        const userCheck = await pool.query(
            "SELECT is_super_admin FROM users WHERE id = $1",
            [user_id]
        );
        
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        if (userCheck.rows[0].is_super_admin === 1) {
            return res.status(400).json({ error: 'Нельзя забрать права у супер-админа' });
        }
        
        await pool.query(
            "UPDATE users SET is_admin = 0 WHERE id = $1",
            [user_id]
        );
        
        res.json({ success: true, message: 'Права админа забраны' });
    } catch (err) {
        console.error('❌ Ошибка забирания прав админа:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== MESSAGES =====
app.post('/api/messages', async (req, res) => {
    const { sender_id, receiver_id, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Сообщение не может быть пустым' });

    try {
        const result = await pool.query(
            `INSERT INTO messages (sender_id, receiver_id, message) VALUES ($1, $2, $3) RETURNING id`,
            [sender_id, receiver_id, message]
        );
        res.json({ success: true, message_id: result.rows[0].id });
    } catch (err) {
        console.error('❌ Ошибка отправки сообщения:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/messages/:user1/:user2', async (req, res) => {
    const user1 = req.params.user1;
    const user2 = req.params.user2;
    try {
        const result = await pool.query(`
            SELECT * FROM messages 
            WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
            ORDER BY created_at ASC
        `, [user1, user2]);
        
        await pool.query("UPDATE messages SET is_read = 1 WHERE sender_id = $1 AND receiver_id = $2", [user2, user1]);
        const messagesWithDate = result.rows.map(msg => ({
            ...msg,
            formatted_date: formatMessageDate(msg.created_at)
        }));
        res.json(messagesWithDate || []);
    } catch (err) {
        console.error('❌ Ошибка получения сообщений:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/message/:id', async (req, res) => {
    const id = req.params.id;
    const { sender_id, message } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Сообщение не может быть пустым' });
    }

    try {
        const check = await pool.query('SELECT sender_id FROM messages WHERE id = $1', [id]);
        if (check.rows.length === 0) {
            return res.status(404).json({ error: 'Сообщение не найдено' });
        }
        if (Number(check.rows[0].sender_id) !== Number(sender_id)) {
            return res.status(403).json({ error: 'Нельзя изменять чужое сообщение' });
        }

        await pool.query(`UPDATE messages SET message = $1 WHERE id = $2`, [message.trim(), id]);
        res.json({ success: true, message: 'Сообщение изменено' });
    } catch (err) {
        console.error('❌ Ошибка изменения сообщения:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/message/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await pool.query("DELETE FROM messages WHERE id = $1", [id]);
        res.json({ success: true, message: 'Сообщение удалено' });
    } catch (err) {
        console.error('❌ Ошибка удаления сообщения:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/chats/:user_id', async (req, res) => {
    const user_id = req.params.user_id;
    try {
        const result = await pool.query(`
            SELECT DISTINCT 
                CASE 
                    WHEN m.sender_id = $1 THEN m.receiver_id
                    ELSE m.sender_id
                END AS chat_user_id,
                u.username,
                u.full_name,
                u.profile_pic,
                (SELECT message FROM messages 
                 WHERE (sender_id = $1 AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = $1)
                 ORDER BY created_at DESC LIMIT 1) as last_message,
                (SELECT created_at FROM messages 
                 WHERE (sender_id = $1 AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = $1)
                 ORDER BY created_at DESC LIMIT 1) as last_message_time,
                (SELECT COUNT(*) FROM messages 
                 WHERE sender_id = u.id AND receiver_id = $1 AND is_read = 0) as unread_count
            FROM messages m
            JOIN users u ON u.id = CASE 
                WHEN m.sender_id = $1 THEN m.receiver_id
                ELSE m.sender_id
            END
            WHERE m.sender_id = $1 OR m.receiver_id = $1
            GROUP BY m.sender_id, m.receiver_id, u.id, u.username, u.full_name, u.profile_pic
            ORDER BY last_message_time DESC
        `, [user_id]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('❌ Ошибка получения чатов:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== SEARCH =====
app.get('/api/search', async (req, res) => {
    const q = req.query.q || '';
    try {
        let query = `SELECT id, username, full_name, profile_pic FROM users`;
        let params = [];
        
        if (q.length > 0) {
            query += ` WHERE username LIKE $1 OR full_name LIKE $2`;
            params = [`%${q}%`, `%${q}%`];
        }
        
        query += ` ORDER BY username LIMIT 50`;
        const result = await pool.query(query, params);
        res.json(result.rows || []);
    } catch (err) {
        console.error('❌ Ошибка поиска:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== USERS (admin) =====
app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query("SELECT id, username, full_name, profile_pic, is_admin, is_super_admin, created_at FROM users");
        res.json(result.rows || []);
    } catch (err) {
        console.error('❌ Ошибка получения пользователей:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== ALL COMMENTS (admin) =====
app.get('/api/all-comments', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, u.username, p.id as post_id
            FROM comments c
            JOIN users u ON c.user_id = u.id
            JOIN posts p ON c.post_id = p.id
            ORDER BY c.created_at DESC
        `);
        res.json(result.rows || []);
    } catch (err) {
        console.error('❌ Ошибка получения комментариев:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== NOTIFICATIONS =====
app.get('/api/notifications/:user_id', async (req, res) => {
    const user_id = req.params.user_id;
    try {
        const result = await pool.query(`
            SELECT n.*, u.username, u.profile_pic
            FROM notifications n
            JOIN users u ON n.from_user_id = u.id
            WHERE n.user_id = $1
            ORDER BY n.created_at DESC
            LIMIT 50
        `, [user_id]);
        
        await pool.query("UPDATE notifications SET is_read = 1 WHERE user_id = $1", [user_id]);
        const notifsWithDate = result.rows.map(n => ({
            ...n,
            formatted_date: formatDate(n.created_at)
        }));
        res.json(notifsWithDate || []);
    } catch (err) {
        console.error('❌ Ошибка получения уведомлений:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/notifications/unread/:user_id', async (req, res) => {
    const user_id = req.params.user_id;
    try {
        const result = await pool.query("SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = 0", [user_id]);
        res.json({ count: parseInt(result.rows[0].count) || 0 });
    } catch (err) {
        console.error('❌ Ошибка получения непрочитанных уведомлений:', err);
        res.status(500).json({ error: err.message });
    }
});

// ===== ADMIN =====
app.post('/api/delete-all-posts', async (req, res) => {
    const { admin_id } = req.body;
    try {
        await pool.query("DELETE FROM posts WHERE user_id != $1", [admin_id]);
        res.json({ success: true, message: 'Все посты удалены' });
    } catch (err) {
        console.error('❌ Ошибка удаления:', err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/delete-all-users', async (req, res) => {
    const { admin_id } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query("DELETE FROM likes WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM comments WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM followers WHERE follower_id != $1 OR following_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM messages WHERE sender_id != $1 AND receiver_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM notifications WHERE user_id != $1 OR from_user_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM posts WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM users WHERE id != $1 AND is_admin = 0", [admin_id]);
        await client.query('COMMIT');
        res.json({ success: true, message: 'Все пользователи (кроме админа) удалены' });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('❌ Ошибка удаления пользователей:', err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

app.post('/api/delete-everything', async (req, res) => {
    const { admin_id } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query("DELETE FROM likes WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM comments WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM followers WHERE follower_id != $1 OR following_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM messages WHERE sender_id != $1 AND receiver_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM notifications WHERE user_id != $1 OR from_user_id != $1", [admin_id, admin_id]);
        await client.query("DELETE FROM posts WHERE user_id != $1", [admin_id]);
        await client.query("DELETE FROM users WHERE id != $1 AND is_admin = 0", [admin_id]);
        await client.query('COMMIT');
        res.json({ success: true, message: 'Всё удалено! (кроме админа)' });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('❌ Ошибка удаления всего:', err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// ===== TEST =====
app.get('/api/test', (req, res) => {
    res.json({ status: 'ok', message: 'Сервер работает!' });
});

app.get('/favicon.ico', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// ===== SERVER START =====
initDatabase().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
        console.log('\n' + '='.repeat(60));
        console.log('✅ СЕРВЕР ЗАПУЩЕН!');
        console.log('='.repeat(60));
        console.log(`📸 Instagram Clone: http://localhost:${PORT}`);
        console.log(`👤 Супер-админ: super_admin / 12345678M`);
        console.log(`👤 Админ: admin / admin123`);
        console.log(`📁 База данных: PostgreSQL (${process.env.DATABASE_URL ? 'Render' : 'Local'})`);
        console.log('='.repeat(60) + '\n');
    });
}).catch(err => {
    console.error('❌ Ошибка инициализации базы данных:', err);
    process.exit(1);
});