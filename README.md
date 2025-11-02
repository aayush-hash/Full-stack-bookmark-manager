# 📚 Bookmark Manager - Full Stack App

A full-stack bookmark management application built with React, TypeScript, Hono, PostgreSQL, and Tailwind CSS.

## 🚀 Features

- Add, edit, delete bookmarks
- Tag system for organization
- Filter bookmarks by tags
- Responsive design
- Full-stack TypeScript

## 🛠️ Tech Stack

**Frontend:**

- React 18 + TypeScript
- Tailwind CSS
- Vite

**Backend:**

- Hono (Web framework)
- Bun runtime
- PostgreSQL
- Docker

## 📁 Project Structure

bookmark-fullstack/
├── backend/ # Hono API server
├── frontend/ # React application
└── README.md

## 🏃‍♂️ Quick Start

### Prerequisites

- Bun (or Node.js)
- Docker & Docker Compose
- PostgreSQL (via Docker)

### Backend Setup

```bash
cd backend
bun install
bun run db:up
bun run db:setup
bun run dev

### Frontend Setup
cd frontend
bun install
bun run dev

📊 API Endpoints
GET /api/bookmarks - Get all bookmarks

POST /api/bookmarks - Create bookmark

PUT /api/bookmarks/:id - Update bookmark

DELETE /api/bookmarks/:id - Delete bookmark

GET /api/bookmarks/tags/all - Get all tags



```
