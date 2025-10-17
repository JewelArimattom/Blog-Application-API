# Blog Application API — Documentation

## Overview
The **Blog Application API** is a RESTful service for managing users, blog posts, and comments.  
It uses **JWT-based authentication** and integrates with **MongoDB Atlas**.  
Interactive documentation is available at `/docs`.

---

## Base URL
- **Local:** `http://localhost:3000`

---

## Authentication
Authentication is via **JWT Bearer Token**.

```bash
Authorization: Bearer <token>
```
- Tokens are generated after `/register` and `/login`.
- Token expiry: **1 hour**

---

## Environment Variables

| Variable | Description | Example |
|-----------|--------------|----------|
| `MONGODB` | MongoDB connection string | `mongodb+srv://user:pass@cluster/db` |
| `JWT_SECRET` | JWT signing key | `supersecret123` |
| `PORT` | App port | `3000` |
| `LOG_LEVEL` | Logging detail level | `debug` |

---

## Data Models

###  User
```json
{
  "_id": "string",
  "username": "string",
  "email": "string",
  "password": "string (hashed)"
}
```

###  Post
```json
{
  "_id": "string",
  "title": "string",
  "content": "string",
  "author": "ObjectId(User)",
  "createdAt": "date-time",
  "updatedAt": "date-time"
}
```

###  Comment
```json
{
  "_id": "string",
  "post": "ObjectId(Post)",
  "content": "string",
  "author": "ObjectId(User)",
  "createdAt": "date-time",
  "updatedAt": "date-time"
}
```

---

## Setup Guide

### 1. Install Requirements
- Node.js v18+
- MongoDB Atlas or local MongoDB

### 2. Clone & Install
```bash
git clone <repo-url>
cd blog-api
npm install
```

### 3. Configure Environment
Create a `.env` file:
```bash
MONGODB=<connection-string>
JWT_SECRET=<your-secret>
PORT=3000
LOG_LEVEL=debug
```

### 4. Start the Server
```bash
npm run dev
```
Server runs at:  
`http://localhost:3000`  
Docs at:  
`http://localhost:3000/docs`

---
## Testing

This project uses:
- **Jest**
- **Supertest**
- **mongodb-memory-server**

### Run Tests

npm test
```

### Why In-Memory MongoDB?
It allows running isolated tests without needing an external MongoDB instance.

-----

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|-----------|------|-------------|
| **POST** | `/register` | ❌ | Register a new user |
| **POST** | `/login` | ❌ | Login and get JWT |
| **GET** | `/posts` | ❌ | Get all posts |
| **GET** | `/posts/:id` | ❌ | Get a single post |
| **POST** | `/posts` | ✅ | Create a new post |
| **PUT** | `/posts/:id` | ✅ (owner) | Update post |
| **DELETE** | `/posts/:id` | ✅ (owner) | Delete post and related comments |
| **GET** | `/comments` | ❌ | Get all comments (filterable by post_id) |
| **POST** | `/comments` | ✅ | Add a comment |
| **PUT** | `/comments/:id` | ✅ (owner) | Edit a comment |
| **DELETE** | `/comments/:id` | ✅ (owner) | Delete a comment |



## Example Requests

### Register
```bash
POST /register
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

### Login
```bash
POST /login
{
  "username": "alice",
  "password": "secret123"
}
```

### Create Post
```bash
POST /posts
Authorization: Bearer <token>
{
  "title": "First Post",
  "content": "Hello World!"
}
```

### Comment on Post
```bash
POST /comments
Authorization: Bearer <token>
{
  "post": "<postId>",
  "content": "Nice article!"
}

-----
## Swagger / OpenAPI
- **Docs endpoint:** `/docs`
- **Source file:** `openapi.yml`
