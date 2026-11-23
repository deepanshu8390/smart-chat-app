# Smart Chat App

A real-time chat application where users sign in with OTP, see who’s online, and chat with live typing indicators and a clear red/yellow/pink theme.

---

## Features (at a glance)

- **OTP-based auth** – Login and signup use one-time passwords sent to email (no passwords to remember).
- **Email delivery** – OTP and welcome emails are sent via Nodemailer (Gmail or other SMTP).
- **Welcome email** – New users get: *“Welcome to Smart Chat App, find your friend and happy using.”*
- **Request validation** – Signup, login, and OTP flows are validated with **Zod** on the backend (and frontend forms).
- **OTP expiry & limits** – OTPs expire after 10 minutes; same email can’t request a new OTP within 60 seconds (reduces spam).
- **MongoDB indexing** – Index on `email` for fast user lookup.
- **Live users** – Top bar shows **count of live users** and **names of everyone currently online** (including “You” for the current user).
- **Typing indicator** – When someone is typing in a chat, the other user sees “X is typing...” in the chat header.
- **Theme toggle** – Dark and light theme; preference stored in `localStorage`.

---

## Tech stack

| Layer    | Tech |
| -------- | ----- |
| Frontend | React, Vite, React Router, Zustand, Socket.IO client, Axios, Zod |
| Backend  | Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT (cookie), Nodemailer, Zod |
| Auth     | OTP via email, JWT in httpOnly cookie |

---

## Project structure

```
SmartChatApp/
├── Backend/          # Express API + Socket.IO
│   ├── controller/    # user (logout, allUsers), otp (request-otp, verify-otp), message
│   ├── models/        # User, Message, Conversation, Otp
│   ├── routes/        # /api/user, /api/message
│   ├── SocketIO/       # Socket server (online users, typing, lastSeen on disconnect)
│   ├── utils/         # mail (Nodemailer), validation (Zod schemas)
│   └── .env           # EMAIL_USER, EMAIL_PASS, MONGODB_URI (rest optional)
├── Frontend/          # React SPA
│   └── src/
│       ├── components/ # Login, Signup (OTP + Zod), LiveUsersBar, Loading
│       ├── context/   # Auth, Socket, Theme
│       ├── home/      # Left (search, user list), Right (chat, messages, typing)
│       └── index.css  # Theme variables (dark/light), red/yellow/pink styles
└── README.md
```

---

## Setup

OTPs are sent **by email only**. You need three settings: the email account that sends OTPs, and a MongoDB connection string.

1. Create `Backend/.env` (copy `Backend/.env.example`):
   ```
   EMAIL_USER=you@gmail.com
   EMAIL_PASS=your-gmail-app-password
   MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/smartchat
   ```
   For Gmail, `EMAIL_PASS` must be an **App Password** (Google Account → Security → 2-Step Verification → App passwords), not your normal password.
   For `MONGODB_URI`, create a free cluster on MongoDB Atlas, add a database user, allow your IP under Network Access, and copy the "Connect → Drivers" string.
2. From the project root:
   ```
   npm run setup    # install backend + frontend packages
   npm run build    # build the frontend
   npm start        # http://localhost:8871
   ```

Defaults (nothing to set):
- **JWT secret**: generated on first run and kept in `Backend/.data/jwt-secret`. Set `JWT_TOKEN` to override.
- **Port**: 8871 (`PORT` to change).
- If `EMAIL_USER` / `EMAIL_PASS` are missing, the server prints each OTP in its console instead of emailing it (local testing only).

### Development (hot reload)

Run `npm run dev:backend` and `npm run dev:frontend` in two terminals, then open http://localhost:3001 (Vite proxies `/api` and the socket to the backend).

### Testing with two users

Use Gmail "plus" addresses: `you+test1@gmail.com` and `you+test2@gmail.com` both deliver to your own inbox but count as separate accounts. Log in as each in a different browser (or one normal + one incognito window).

When done, remove every account whose email contains `+test`, with its messages and chats:

```
npm run remove-test-users            # shows what would be deleted
npm run remove-test-users -- --yes   # deletes it
```

For the live site, use a separate database name in its `MONGODB_URI` (e.g. `/smart-chat-app-live`) so local test data never shows up there.

---

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/user/request-otp` | Send OTP to email (body: `email`, `type`: `"signup"` \| `"login"`, `fullname` if signup) |
| POST   | `/api/user/verify-otp`  | Verify OTP and sign in / create account (sets JWT cookie) |
| POST   | `/api/user/logout`     | Logout (clears cookie, updates lastSeen) |
| GET    | `/api/user/allusers`   | List all users except current (protected) |
| POST   | `/api/message/send/:id`| Send message to user `:id` (protected) |
| GET    | `/api/message/get/:id` | Get conversation with user `:id` (protected) |

Socket events: `getOnlineUsers` (list of `{ userId, fullname }`), `typing`, `stopTyping`, `newMessage`.

---

*Smart Chat App – find your friend and chat in real time.*
