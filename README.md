# CryptoTracker Backend API

A robust, scalable, and production-ready RESTful backend service for tracking real-time cryptocurrency prices and managing automated user price alerts. Built with **Node.js**, **Express**, and **PostgreSQL** using **Sequelize ORM**, featuring secure HTTP-only cookie authentication with token rotation, role-based tier limits, automated background cron jobs, and instant email notifications.

---

## Key Features

* **🔐 Secure Authentication & Session Management:**
  * JWT-based authentication stored in secure, `HttpOnly` cookies (`accessToken` & `refreshToken`).
  * **Refresh Token Rotation** with reuse detection to prevent session hijacking.
  * Password hashing using `bcrypt`.
* **💎 Role-Based Subscription Tiers (Freemium Model):**
  * **Free Plan:** Limited to 1 active price alert at a time.
  * **Premium Plan:** Unlimited active price alerts via an instant account upgrade endpoint.
* **⏱️ Automated Background Price Tracking (Cron Jobs):**
  * Scheduled worker (`node-cron`) that fetches live market data (Price, Market Cap, 24h Change) from the **CoinGecko API**.
  * Built-in concurrency lock (`isJobRunning`) to prevent overlapping execution cycles.
  * Atomic `UPSERT` operations to keep database records synchronized.
* **🔔 Smart Alert Engine & Email Notifications:**
  * Evaluates active user alerts (`above` or `below` target price) immediately upon creation and during every price sync cycle.
  * Automatically expires outdated alerts based on `endTime`.
  * Dispatches formatted HTML email notifications via **Nodemailer** (SMTP) as soon as an alert triggers.
* **🏗️ Clean MVC Architecture:**
  * Modular separation of concerns across `config`, `models`, `controllers`, `middlewares`, `routes`, and `services`.

---

## 🛠️ Tech Stack

* **Runtime & Framework:** Node.js, Express.js
* **Database & ORM:** PostgreSQL, Sequelize ORM (`pg`)
* **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cookie-parser`
* **Scheduling & External APIs:** `node-cron`, `axios` (CoinGecko API)
* **Email Service:** `nodemailer` (SMTP / Ethereal Sandbox)

---

## 📂 Project Structure

```text
crypto-tracker-backend/
├── src/
│   ├── config/
│   │   └── db.js               # PostgreSQL & Sequelize connection setup
│   ├── controllers/
│   │   ├── alertController.js  # Alert creation, retrieval, and deletion logic
│   │   ├── cryptoController.js # Cryptocurrency market data endpoints
│   │   └── userController.js   # Auth (SignUp, SignIn, Refresh, Logout) & Upgrade
│   ├── middlewares/
│   │   ├── authMiddleware.js   # JWT cookie verification guard
│   │   └── roleMiddleware.js   # Subscription tier & active alert limit enforcement
│   ├── models/
│   │   ├── alert.js            # Alert schema & relational associations
│   │   ├── crypto.js           # Cryptocurrency schema
│   │   └── user.js             # User schema
│   ├── routes/
│   │   ├── alertRoutes.js      # /api/alerts endpoints
│   │   ├── cryptoRoutes.js     # /api/cryptos endpoints
│   │   └── userRoutes.js       # /api/users endpoints
│   └── services/
│       ├── cronService.js      # Background job scheduler with lock mechanism
│       ├── cryptoService.js    # CoinGecko API fetcher & alert evaluation engine
│       └── emailService.js     # Nodemailer SMTP transporter & HTML templates
├── .env.example                # Environment variables template
├── .gitignore                  # Ignored files (node_modules, .env)
├── app.js                      # Application entry point
└── package.json                # Project dependencies and scripts
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/Salibi11/crypto-tracker-backend.git
cd crypto-tracker-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```env
PORT=5000
NODE_ENV=development

# JWT Secrets
JWT_SECRET=your_access_token_secret_key
R_JWT_SECRET=your_refresh_token_secret_key

# PostgreSQL Database
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_postgres_password
PG_DATABASE=cryptoTracker

# SMTP Email Configuration (e.g., Ethereal Email or Gmail)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
```

### 4. Start the Server
Make sure your PostgreSQL service is running and the target database (`cryptoTracker`) is created. Sequelize will automatically sync and build the relational tables on startup.
```bash
npm run dev
```

---

## 📡 API Endpoints

### 👤 User & Authentication (`/api/users`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/signup` | Public | Register a new user (`free` role by default) and set auth cookies. |
| `POST` | `/signin` | Public | Authenticate user and issue access & refresh tokens in cookies. |
| `POST` | `/refresh` | Public (Cookie) | Rotate refresh token and issue a new access token. |
| `POST` | `/logout` | Private | Clear auth cookies and invalidate refresh token in database. |
| `PATCH` | `/upgrade` | Private | Upgrade user account from `free` to `premium` and refresh session. |

### 📈 Cryptocurrencies (`/api/cryptos`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Get latest tracked prices, market caps, and 24h changes for all coins. |
| `GET` | `/:coinId` | Public | Get detailed market data for a specific coin (e.g., `bitcoin`). |

### 🔔 Price Alerts (`/api/alerts`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Private | Create a new price alert (enforces 1 active alert limit for `free` users). |
| `GET` | `/` | Private | Retrieve all alerts belonging to the authenticated user. |
| `DELETE` | `/:id` | Private | Delete a specific alert owned by the user. |

---

## 🛡️ Database Schema & Relationships

* **Users (`1`) ➔ Alerts (`Many`):** One user can create multiple alerts. Deleting a user cascades and removes all associated alerts (`ON DELETE CASCADE`).
* **Cryptos (`1`) ➔ Alerts (`Many`):** Linked via unique `coinId` (`bitcoin`, `ethereum`, `solana`) to ensure referential integrity.
