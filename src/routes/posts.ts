import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database';

const router = Router();

// GET /api/posts - List all posts
router.get('/', async (_req: Request, res: Response) => {
    try {
        const result = await pool.query(
            `SELECT id, title,
              LEFT(content, 300) AS snippet,
              created_at, updated_at
       FROM posts
       ORDER BY updated_at DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching posts:', err);
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
});

// GET /api/posts/:id - Get single post
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT * FROM posts WHERE id = $1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error fetching post:', err);
        res.status(500).json({ error: 'Failed to fetch post' });
    }
});

// POST /api/posts - Create new post
router.post('/', async (req: Request, res: Response) => {
    try {
        const { title, content } = req.body;
        if (!title || title.trim() === '') {
            res.status(400).json({ error: 'Title is required' });
            return;
        }
        const id = uuidv4();
        const result = await pool.query(
            `INSERT INTO posts (id, title, content, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
            [id, title.trim(), content || '']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating post:', err);
        res.status(500).json({ error: 'Failed to create post' });
    }
});

// PUT /api/posts/:id - Update existing post
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const { title, content } = req.body;
        if (!title || title.trim() === '') {
            res.status(400).json({ error: 'Title is required' });
            return;
        }
        const result = await pool.query(
            `UPDATE posts
       SET title = $1, content = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
            [title.trim(), content || '', req.params.id]
        );
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating post:', err);
        res.status(500).json({ error: 'Failed to update post' });
    }
});

// DELETE /api/posts/:id - Delete post
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'DELETE FROM posts WHERE id = $1 RETURNING id',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }
        res.json({ message: 'Post deleted', id: result.rows[0].id });
    } catch (err) {
        console.error('Error deleting post:', err);
        res.status(500).json({ error: 'Failed to delete post' });
    }
});

export default router;
