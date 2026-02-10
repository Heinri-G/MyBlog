---
description: How to start the development server and install dependencies
---

## Prerequisites
- Node.js (v18+) installed
- PostgreSQL running locally
- Database `myblog` created: `CREATE DATABASE myblog;`

## Install Dependencies
// turbo
```
cmd /c "npm install"
```

## Start Dev Server
```
cmd /c "npm run dev"
```

The server runs at `http://localhost:3000`. Nodemon watches `src/` for changes and auto-restarts.

## Environment Variables
`.env` file in project root:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/myblog
PORT=3000
```
