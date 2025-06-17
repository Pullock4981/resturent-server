# 🍽️ Restaurant Management System – Server

This is the **backend/server** for the Restaurant Management System. Built with **Express.js**, it handles API requests, user authentication, order management, and MongoDB database operations.


## 🎯 Purpose

The purpose of this server is to support a restaurant web application by:

- Handling secure API routes for order and user management
- Verifying Firebase authentication tokens
- Interacting with MongoDB for storing and retrieving data

---

## 🔑 Key Features

- 🔐 Firebase Admin authentication for route protection
- 📦 CRUD operations for orders and users
- 🛡️ CORS support for secure cross-origin requests
- 🧩 Modular structure for easy expansion
- 📁 Environment variable support via `.env`

---

## 📦 NPM Packages Used

| Package          | Purpose                                   |
|------------------|-------------------------------------------|
| `express`        | Core server framework                     |
| `mongodb`        | Database client to interact with MongoDB  |
| `cors`           | Enables CORS for client-server interaction|
| `dotenv`         | Loads environment variables from `.env`   |
| `firebase-admin` | Verifies and manages Firebase users       |

---

## 🏗️ Getting Started

### Prerequisites

- Node.js
- MongoDB URI
- Firebase Admin SDK credentials

### Setup Instructions

```bash
# Clone the repository
git clone https://github.com/your-username/resturent-management-system-server.git
cd resturent-management-system-server

# Install dependencies
npm install

# Add environment variables
touch .env
