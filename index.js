const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// ============================================
// API ROUTES
// ============================================

// --- 1. Tools Directory Endpoint ---
app.get('/api/tools', (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM tools');
        const tools = stmt.all();
        res.json({ success: true, data: tools });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// --- 2. Blog Posts Endpoint (AI Generated Content) ---
// Get all published posts
app.get('/api/blog', (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM blog_posts WHERE status = ?');
        const posts = stmt.all('published');
        res.json({ success: true, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Create a new drafted post
app.post('/api/blog', (req, res) => {
    const { title, slug, content, seo_keywords, author_id } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO blog_posts (title, slug, content, seo_keywords, author_id) VALUES (?, ?, ?, ?, ?)');
        const info = stmt.run(title, slug, content, seo_keywords, author_id);
        res.status(201).json({ success: true, message: 'Blog post drafted', id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// --- 3. User History / Generated Content Endpoint ---
app.get('/api/history/:userId', (req, res) => {
    try {
        const userId = req.params.userId;
        const stmt = db.prepare('SELECT g.*, t.name as tool_name FROM generated_content g JOIN tools t ON g.tool_id = t.id WHERE g.user_id = ? ORDER BY g.created_at DESC');
        const history = stmt.all(userId);
        res.json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/generate', (req, res) => {
    // In a real scenario, this connects to Gemini/OpenAI
    // For this boilerplate, we log the result to DB.
    const { user_id, tool_id, prompt, result } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO generated_content (user_id, tool_id, prompt, result) VALUES (?, ?, ?, ?)');
        const info = stmt.run(user_id, tool_id, prompt, result);
        res.status(201).json({ success: true, id: info.lastInsertRowid, message: 'Content Generated & Saved' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`AI Trend Tools Backend running on port ${PORT}`);
    console.log(`=> Tools API: http://localhost:${PORT}/api/tools`);
    console.log(`=> Blog API: http://localhost:${PORT}/api/blog`);
});
