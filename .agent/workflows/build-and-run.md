---
description: How to build for production and run the compiled output
---

## Build
// turbo
```
cmd /c "npm run build"
```
This compiles TypeScript from `src/` into `dist/`.

## Run Production
```
cmd /c "npm start"
```
Runs `node dist/server.js`. Ensure `.env` is present with the correct `DATABASE_URL`.
