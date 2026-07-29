# Mini Project Backend

Separate Node.js, Express.js, and MongoDB backend for the React mini project.

## Setup

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `.env` with your MongoDB Atlas connection string. This project expects
`MONGO_URI` to point to Atlas, for example:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.m2iqkog.mongodb.net/?appName=Cluster0
```

If Atlas blocks the connection, open Atlas Network Access and add your current IP
address before starting the server.

## Import JSON Server Data

Existing JSON Server users and blogs from `../db.json` can be moved into MongoDB:

```bash
cd backend
npm run migrate:json
```

The migration hashes JSON user passwords, preserves original JSON IDs in
`legacyJsonId`, and can be rerun without duplicating existing records.

## API Routes

Auth:

```txt
POST /api/auth/signup
POST /api/auth/login
```

Blogs:

```txt
GET    /api/blogs
GET    /api/blogs/:id
POST   /api/blogs
PATCH  /api/blogs/:id
DELETE /api/blogs/:id
```

Protected blog routes need this header:

```txt
Authorization: Bearer <token>
```
