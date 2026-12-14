# Smart Chat App

A real-time chat app: sign up with email and password, see who's online, and chat with live messages and typing indicators. Includes an admin screen to manage users. Red/yellow/pink theme, dark and light mode, works on phones.

---

## Features

- **Email + password accounts**: passwords are stored as bcrypt hashes. Too many wrong attempts lock that login for 15 minutes.
- **No password reset by email**: forgotten passwords are reset by the admin.
- **Live chat**: messages, typing indicator and online status update instantly (Socket.IO). Works with several tabs open.
- **Mobile layout**: chat list and open chat each take the full screen on phones, with a back button.
- **Admin screen (`/admin`)**, protected by `ADMIN_PASSWORD`:
  - stats: users, online now, new this week, messages, messages today, blocked
  - search and filter users (online, blocked, no password set)
  - reset any user's password (with a generator; copied to the clipboard)
  - rename, block/unblock, log out everywhere, delete (with all their messages and chats)
  - add a user directly
  - resetting a password, blocking or logging out a user signs them out of every open tab immediately
- **Validation** with Zod on both the frontend and backend.

---

## Tech stack

| Layer    | Tech |
| -------- | ---- |
| Frontend | React, Vite, React Router, Zustand, Socket.IO client, Axios, Zod |
| Backend  | Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT (httpOnly cookie), bcryptjs, Zod |

---

## Project structure

```
smart-chat-app/
├── package.json        # setup / build / start for the whole app
├── Backend/            # Express API + Socket.IO; also serves the built frontend
│   ├── controller/     # user (signup, login), message, admin
│   ├── middleware/     # secureRoute (user login), adminAuth (ADMIN_PASSWORD)
│   ├── models/         # User, Message, Conversation
│   ├── routes/         # /api/user, /api/message, /api/admin
│   ├── SocketIO/       # live messages, typing, online users, forced logout
│   ├── scripts/        # remove-test-users
│   └── .env            # your settings (see .env.example)
└── Frontend/
    └── src/
        ├── admin/      # /admin screen
        ├── components/ # Login, Signup, LiveUsersBar
        ├── context/    # auth, socket, theme, message hooks
        └── home/       # chat list (left) and chat (right)
```

---

## Setup

1. Create `Backend/.env` (copy `Backend/.env.example`):
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/smart-chat-app
   ADMIN_PASSWORD=choose-a-long-admin-password
   ```
   - `MONGODB_URI`: from MongoDB Atlas (free). Add a database user, allow your IP under Network Access, and copy the "Connect → Drivers" string.
   - `ADMIN_PASSWORD`: the password for `/admin`. Leave it out to turn admin off.
   - Optional: `JWT_TOKEN` (generated automatically if missing) and `PORT` (default 8871).
2. From the project root:
   ```
   npm run setup    # install backend + frontend packages
   npm run build    # build the frontend
   npm start        # http://localhost:8871  (admin: /admin)
   ```

### Development (hot reload)

Run `npm run dev:backend` and `npm run dev:frontend` in two terminals, then open http://localhost:3001.

### Testing with two users

Sign up two accounts with emails containing `+test` (e.g. `you+test1@gmail.com`). Use a different browser or an incognito window for the second one. Afterwards, remove every `+test` account with its messages and chats:

```
npm run remove-test-users            # shows what would be deleted
npm run remove-test-users -- --yes   # deletes it
```

---

## Deploying on Render

One **Web Service** runs everything (API, live updates and the website):

| Setting | Value |
|---|---|
| Root Directory | *(empty)* |
| Build Command | `npm run setup && npm run build` |
| Start Command | `npm start` |

Environment variables:
- `MONGODB_URI`: use a separate database name for the live site, e.g. `/smart-chat-app-live`.
- `ADMIN_PASSWORD`
- `JWT_TOKEN`: any long random string. Without it, users are logged out each time the free instance restarts.

In Atlas → Network Access, allow `0.0.0.0/0`.

---

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/user/signup` | Create an account (`fullname`, `email`, `password`) and log in |
| POST   | `/api/user/login`  | Log in (`email`, `password`) |
| POST   | `/api/user/logout` | Log out (clears the cookie) |
| GET    | `/api/user/allusers` | Other users for the chat list (logged in) |
| POST   | `/api/message/send/:id` | Send a message to user `:id` (logged in) |
| GET    | `/api/message/get/:id`  | Messages with user `:id` (logged in) |
| *      | `/api/admin/...` | Admin API; needs the `x-admin-key: <ADMIN_PASSWORD>` header |
