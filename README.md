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
│   └── .env           # PORT, MONGODB_URI, JWT_TOKEN, EMAIL_USER, EMAIL_PASS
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

### Backend

1. `cd Backend`
2. `npm install`
3. Create `.env` with:
   - `PORT=8871`
   - `MONGODB_URI=<your MongoDB connection string>`
   - `JWT_TOKEN=<secret for JWT>`
   - `EMAIL_USER=<sender email>`
   - `EMAIL_PASS=<app password for that email>`
4. `npm start` (runs on port 8871)

### Frontend

1. `cd Frontend`
2. `npm install`
3. Ensure API (and Socket) target matches backend. Default: `http://localhost:8871`.  
   Optionally set `VITE_SOCKET_URL` in `.env` if the backend runs elsewhere.
4. `npm run dev` (e.g. port 3001)

Use **Login** or **Sign up** with your email; OTP will be sent to that address. After verifying OTP, you can chat and see live users and typing status.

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
