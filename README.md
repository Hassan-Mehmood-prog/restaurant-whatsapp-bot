# WhatsApp Business Restaurant Chatbot & Dashboard 🍔🤖

A complete, production-ready full-stack application for managing restaurant menus, incoming customer orders, and automating the checkout process via a simulated or live WhatsApp Chatbot.

## Table of Contents
- [Overview](#overview)
- [Technologies Used](#technologies-used)
- [Project Architecture & Pathways](#project-architecture--pathways)
- [Core Features](#core-features)
- [Setup & Installation](#setup--installation)

---

## Overview
This system is designed using a multi-tenant backend built inside a strict Clean Architecture pattern. It acts as the "Brain" processing massive webhook payloads directly from the Meta Developer WhatsApp API. As messages are received via WhatsApp, the bot seamlessly traverses an intelligent state machine: **Greeting ➔ Catalog ➔ Item Addition ➔ Order Review ➔ Complete**.

Simultaneously, restaurant admins can use the sleek Next.js Dark Mode dashboard to monitor live incoming orders streaming into their Kitchen, or to dynamically update their menus.

---

## Technologies Used
**Backend API (`/chatbot-backend`)**
* **Runtime**: Node.js & TypeScript
* **Framework**: Express.js
* **Database**: MongoDB (Mongoose ORM)
* **Authentication**: JWT (JSON Web Tokens)
* **Architecture**: Repository and Service patterns

**Frontend Admin (`/chatbot-frontend`)**
* **Framework**: Next.js 14+ (App Router)
* **Styling**: Tailwind CSS (Dark theme native)
* **State Management**: React Hooks & native Fetch polling

---

## Project Architecture & Pathways

The workspace acts as an independent multi-repo:

```text
whatsapp-restaurant/
├── chatbot-backend/                 # Node.js API Core
│   ├── src/
│   │   ├── controllers/             # Express HTTP handlers (Auth, Menu, Webhook)
│   │   ├── services/                # Business logic (State Machine, Axios calls)
│   │   ├── models/                  # Mongoose MongoDB Schemas
│   │   ├── middlewares/             # Security (JWT Auth)
│   │   └── routes/index.ts          # Central API routing hub
│   └── package.json                 
└── chatbot-frontend/                # Next.js UI Core
    ├── src/
    │   ├── app/
    │   │   ├── chat/                # Live frontend WhatsApp simulator
    │   │   ├── dashboard/           # Admin Dashboard root
    │   │   └── layout.tsx           # Global and Sidebar layouts
    │   └── lib/api.ts               # HTTP wrapper configured for backend CORS
    └── .babelrc                     # Next.js turbopack bypass
```

---

## Core Features
1. **Intelligent State Machine**: A deeply integrated chat processor (`ChatbotService.ts`) preventing customers from executing invalid commands, protecting against cart manipulation, and maintaining individual cart boundaries.
2. **Visual Web Simulator**: A dedicated `/chat` endpoint mimicking the Meta API webhook synchronously to test customer interactions live without requiring paid API credits.
3. **Live Dashboard Polling**: Admin panels built visually using modern Tailwind tokens, updating in near real-time.
4. **Developer Bootstrap**: An instant environment setup API to seed MongoDB with dummy records and bypass cumbersome GUI setup during early development.

---

## Setup & Installation

### 1. Prerequisites
Ensure you have the following installed on your machine:
- Node.js (v18+)
- Local MongoDB Community Server (`mongodb://localhost:27017` running)

### 2. Boot the Backend
Open up your command line and initialize the background API:
```bash
cd chatbot-backend
npm install
npx ts-node src/server.ts
```
*Wait for the console log: `Successfully connected to MongoDB.`*

### 3. Bootstrap your Database
In a separate single-use terminal, run the following HTTP request to seed your Admin account and Demo Restaurant simultaneously:
```bash
# Windows PowerShell
curl.exe -X POST http://localhost:5000/api/auth/bootstrap
```

### 4. Boot the Frontend
Finally, run the UI. You might need to use the `.babelrc` bypass script automatically configured if you receive strict `BMI2` instruction errors on native Windows.
```bash
cd chatbot-frontend
npm install
npm run dev
```

### 5. Access the Platform
Navigate to the following interfaces:
- **Admin Dashboard**: `http://localhost:3000` *(Login with `admin@demo.com` and `password123`)*
- **Chat Simulator**: `http://localhost:3000/chat`
