# 🌍 Wanderlust Travel App — Backend Server

A secure **REST API** server built with **Express.js v5** and **MongoDB** for the Wanderlust Travel Booking application. It handles destinations, bookings, and authentication verification using **JWKS-based JWT verification**.

## 🔗 Live API

> 🚀 [Deployed on Vercel](https://wanderlust-travel-app-server.vercel.app)

---

## ✨ Features

- 📍 Destinations API (public read, admin-protected write)
- 📅 Bookings API (user-specific, token protected)
- 🔐 JWT verification via **JWKS** from better-auth
- 👑 Role-based access control (Admin middleware)
- 🌐 CORS-enabled for cross-origin requests
- ☁️ Deployed serverlessly on Vercel

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| [Express.js v5](https://expressjs.com/) | Web Framework |
| [MongoDB](https://www.mongodb.com/) | Database |
| [jose-cjs](https://www.npmjs.com/package/jose-cjs) | JWT / JWKS Verification |
| [cors](https://www.npmjs.com/package/cors) | Cross-Origin Resource Sharing |
| [dotenv](https://www.npmjs.com/package/dotenv) | Environment Variable Management |

---

## 📁 Project Structure

```
wanderlust-travel-app-server/
├── index.js          # Main server file (routes + middleware + DB)
├── vercel.json       # Vercel serverless config
├── package.json
├── .env              # Environment variables (not committed)
└── .gitignore
```

---

## 🗄️ Database Structure

**Database name:** `wanderlust-database`

| Collection | Purpose |
|---|---|
| `admin` | Travel destination documents (CRUD) |
| `booking` | User booking records |
| `user` | better-auth user data (role-based checks) |

---

## 📡 API Endpoints

### 🌐 Public Routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/destinations` | Get all destinations |
| `GET` | `/destinations/:id` | Get a single destination by ID |

### 🔐 Protected Routes (Requires JWT Token)

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/bookings` | ✅ Token | Create a new booking |
| `GET` | `/bookings/:userId` | ✅ Token | Get all bookings for a user |
| `DELETE` | `/bookings/:id` | ✅ Token | Cancel / delete a booking |

### 👑 Admin-Only Routes (Requires JWT Token + Admin Role)

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/destinations` | ✅ Token + Admin | Add a new destination |
| `PATCH` | `/destinations/:id` | ✅ Token + Admin | Update a destination |
| `DELETE` | `/destinations/:id` | ✅ Token + Admin | Delete a destination |

---

## 🔐 Security Middleware

### 1. `verifyToken`
Extracts and verifies the **Bearer JWT token** from the `Authorization` header using **JWKS** fetched from the frontend's better-auth endpoint (`/api/auth/jwks`).

```js
// Usage
app.post('/bookings', verifyToken, async (req, res) => { ... });
```

### 2. `verifyAdmin`
After token verification, checks the user's **role** in the MongoDB `user` collection. Only allows access if `role === "admin"`.

```js
// Usage
app.post('/destinations', verifyToken, verifyAdmin, async (req, res) => { ... });
```

### Auth Flow

```
Client Request
     │
     │  Authorization: Bearer <JWT>
     ▼
verifyToken (JWKS from better-auth)
     │
     ▼
verifyAdmin (MongoDB role check)
     │
     ▼
Route Handler
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js `v18+`
- MongoDB Atlas account
- Frontend running with better-auth (for JWKS endpoint)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/wanderlust-travel-app-server.git
cd wanderlust-travel-app-server
```

2. **Install dependencies**

```bash
npm install
```

3. **Setup environment variables**

Create a `.env` file in the root:

```env
# Server Port
PORT=5000

# MongoDB Connection String
MONGODB_URI=your_mongodb_atlas_connection_string

# Frontend URL (for JWKS endpoint)
CLIENT_URL=http://localhost:3000
```

4. **Start the server**

```bash
node index.js
```

Server will run at [http://localhost:5000](http://localhost:5000)

---

## 📬 Example API Request

### Book a Trip

```http
POST /bookings
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "userId": "user_abc123",
  "destinationId": "dest_xyz456",
  "destinationName": "Bali, Indonesia",
  "date": "2025-12-15",
  "guests": 2,
  "totalPrice": 1200
}
```

---

## 🌐 Deployment

This server is deployed as a **Vercel Serverless Function**.

The `vercel.json` config routes all requests through `index.js`.

Make sure to add the following **Environment Variables** in your Vercel project settings:

```
PORT
MONGODB_URI
CLIENT_URL
```

---

## 🤝 Related Repository

- 🖥️ **Frontend:** [wanderlust-travel-app](https://github.com/your-username/wanderlust-travel-app)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
