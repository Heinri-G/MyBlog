import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { initializeDatabase } from './database';
import postsRouter from './routes/posts';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.use('/api/posts', postsRouter);

// Fallback to index.html for SPA-style navigation
app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Start server
async function start() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`Blog server running at http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

start();
