# ForkFlow – Restaurant Management System (Server) 🍽️

This is the **backend REST API** for the ForkFlow Restaurant Management System, built with **Express.js**, **MongoDB**, and **Firebase Admin SDK**.

- **Deployed API:** `https://resturent-server-omega.vercel.app`
- **Client Repo:** [resturant-app-client-side](https://github.com/Pullock4981/resturant-app-client-side)

---

## 🔑 Key Features

- 🔐 **Firebase Admin JWT Verification** (`verifyJWT` middleware)
- 🍔 **Food CRUD Endpoints** (fetch all, fetch by ID, fetch by user email, add, update)
- 🛒 **Order & Purchase Endpoints** (place orders, fetch user orders, order count, delete order)
- 👤 **User Storage** in MongoDB
- 🛡️ **CORS & Environment Variable** support

---

## 🛠️ Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm**
- **MongoDB Atlas** cluster & database credentials
- **Firebase Admin SDK** service account JSON file

---

## 🚀 Local Setup Guide

### 1. Clone the repository

```bash
git clone https://github.com/Pullock4981/resturent-server.git
cd resturent-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root of the server directory:

```env
DB_USER=your_mongodb_username
DB_PASSWORD=your_mongodb_password
PORT=3000
```

### 4. Firebase Admin Service Account

Ensure your Firebase Admin SDK private key JSON file is present in the server root as:

```text
resturant-management-app-service-key-from-fbase.json
```

(You can download this from **Firebase Console → Project Settings → Service Accounts → Generate new private key**.)

### 5. Run the server locally

```bash
node index.js
```

The server will start on `http://localhost:3000` (or the `PORT` specified in `.env`).

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | No | Health check (`Food is cooking!`) |
| `GET` | `/foods` | No | Get all foods |
| `GET` | `/foods/:id` | No | Get single food details by ID |
| `GET` | `/foodsEmail?email=...` | Yes | Get foods added by logged-in user |
| `POST` | `/foods` | Yes | Add a new food item |
| `PUT` | `/foods/:id` | Yes | Update an existing food item |
| `POST` | `/users` | No | Store user email |
| `PUT` | `/purchaseFood` | No | Purchase food & update stock |
| `POST` | `/orders` | No | Place a new order |
| `GET` | `/orders?email=...` | Yes | Get orders for a buyer |
| `GET` | `/orderedFoods?email=...` | Yes | Get ordered foods for a user |
| `GET` | `/orders/count/:foodId` | No | Get order count for a food item |
| `DELETE` | `/orders/:id` | No | Delete an order by ID |

---

## ▲ Deploying to Vercel

1. Push your repository to GitHub.
2. Import the repository in **Vercel**.
3. Add `DB_USER` and `DB_PASSWORD` in **Vercel → Project Settings → Environment Variables**.
4. Deploy! (`vercel.json` and `module.exports = app` in `index.js` are already configured for `@vercel/node`.)
