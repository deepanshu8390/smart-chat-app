import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const KEY_STORE = "adminKey"; // kept for this browser tab only
const REFRESH_MS = 15000;

const readKey = () => {
  try {
    return sessionStorage.getItem(KEY_STORE) || "";
  } catch {
    return "";
  }
};
const saveKey = (k) => {
  try {
    k ? sessionStorage.setItem(KEY_STORE, k) : sessionStorage.removeItem(KEY_STORE);
  } catch {
    /* ignore */
  }
};

function api(key) {
  return axios.create({ baseURL: "/api/admin", headers: { "x-admin-key": key } });
}

const fmt = (d) =>
  d ? new Date(d).toLocaleString([], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

function ago(d) {
  if (!d) return "never";
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

function randomPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

const errMsg = (e) => e.response?.data?.error || "Request failed";

// ---------- Lock screen ----------
function AdminLogin({ onUnlock }) {
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!key) return;
    setLoading(true);
    try {
      await api(key).get("/check");
      saveKey(key);
      onUnlock(key);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-box" onSubmit={submit}>
        <h1>Admin</h1>
        <h2>Smart Chat App control panel</h2>
        <div className="auth-field">
          <label>
            <input type="password" placeholder="Admin password" value={key} onChange={(e) => setKey(e.target.value)} autoFocus />
          </label>
        </div>
        <button className="auth-submit" disabled={loading}>
          {loading ? "Checking..." : "Open admin"}
        </button>
        <p className="auth-footer">
          <Link to="/" className="link">
            Back to chat
          </Link>
        </p>
      </form>
    </div>
  );
}

// ---------- Dialog ----------
function Dialog({ title, children, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="admin-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="admin-dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  );
}

function PasswordDialog({ user, onSave, onClose }) {
  const [password, setPassword] = useState(randomPassword);
  const [saving, setSaving] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    setSaving(true);
    const ok = await onSave(password);
    setSaving(false);
    if (ok) {
      try {
        await navigator.clipboard.writeText(password);
        toast.success("New password copied: share it with the user");
      } catch {
        /* clipboard blocked: password is still shown in the form */
      }
      onClose();
    }
  };
  return (
    <Dialog title={`Reset password: ${user.fullname}`} onClose={onClose}>
      <form onSubmit={save}>
        <p className="admin-muted">{user.email}</p>
        <div className="admin-row-input">
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (min 6)" autoFocus />
          <button type="button" className="admin-btn" onClick={() => setPassword(randomPassword())}>
            Generate
          </button>
        </div>
        <p className="admin-muted">They will be logged out everywhere and must log in with this password. It is copied when you save.</p>
        <div className="admin-dialog-actions">
          <button type="button" className="admin-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="admin-btn primary" disabled={saving}>
            {saving ? "Saving..." : "Set password"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function RenameDialog({ user, onSave, onClose }) {
  const [name, setName] = useState(user.fullname);
  const save = async (e) => {
    e.preventDefault();
    if ((await onSave(name.trim())) !== false) onClose();
  };
  return (
    <Dialog title="Rename user" onClose={onClose}>
      <form onSubmit={save}>
        <p className="admin-muted">{user.email}</p>
        <input className="admin-input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        <div className="admin-dialog-actions">
          <button type="button" className="admin-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="admin-btn primary">Save</button>
        </div>
      </form>
    </Dialog>
  );
}

function AddUserDialog({ onSave, onClose }) {
  const [form, setForm] = useState({ fullname: "", email: "", password: randomPassword() });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    if (await onSave(form)) {
      try {
        await navigator.clipboard.writeText(`Email: ${form.email}\nPassword: ${form.password}`);
        toast.success("Login details copied");
      } catch {
        /* ignore */
      }
      onClose();
    }
  };
  return (
    <Dialog title="Add user" onClose={onClose}>
      <form onSubmit={save} className="admin-form">
        <input className="admin-input" placeholder="Full name" value={form.fullname} onChange={set("fullname")} autoFocus />
        <input className="admin-input" placeholder="Email" type="email" value={form.email} onChange={set("email")} />
        <div className="admin-row-input">
          <input placeholder="Password (min 6)" value={form.password} onChange={set("password")} />
          <button type="button" className="admin-btn" onClick={() => setForm((f) => ({ ...f, password: randomPassword() }))}>
            Generate
          </button>
        </div>
        <div className="admin-dialog-actions">
          <button type="button" className="admin-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="admin-btn primary">Create</button>
        </div>
      </form>
    </Dialog>
  );
}

function ConfirmDialog({ title, text, confirmLabel, danger, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="admin-text">{text}</p>
      <div className="admin-dialog-actions">
        <button className="admin-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className={`admin-btn ${danger ? "danger" : "primary"}`}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            setBusy(false);
            onClose();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}

// ---------- Dashboard ----------
function Dashboard({ adminKey, onLock }) {
  const { theme, toggleTheme } = useTheme();
  const http = useMemo(() => api(adminKey), [adminKey]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [dialog, setDialog] = useState(null); // { type, user? }

  const load = useCallback(async () => {
    try {
      const [s, u] = await Promise.all([http.get("/stats"), http.get("/users")]);
      setStats(s.data);
      setUsers(u.data);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Admin password changed or wrong");
        onLock();
      } else toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [http, onLock]);

  useEffect(() => {
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  // Runs an admin action, shows the result, reloads the data. Returns true on success.
  const act = async (fn) => {
    try {
      const res = await fn();
      toast.success(res.data?.message || "Done");
      load();
      return true;
    } catch (err) {
      toast.error(errMsg(err));
      return false;
    }
  };

  const shown = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (q && !u.fullname.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
    if (filter === "online") return u.online;
    if (filter === "blocked") return u.blocked;
    if (filter === "nopass") return !u.hasPassword;
    return true;
  });

  const cards = stats
    ? [
        ["Users", stats.users],
        ["Online now", stats.online],
        ["New (7 days)", stats.newUsers7d],
        ["Messages", stats.messages],
        ["Messages today", stats.messagesToday],
        ["Blocked", stats.blocked],
      ]
    : [];

  const close = () => setDialog(null);
  const u = dialog?.user;

  return (
    <div className="admin">
      <header className="admin-header">
        <h1>Admin</h1>
        <div className="admin-header-actions">
          <button className="admin-btn" onClick={load}>
            Refresh
          </button>
          <button className="admin-btn" onClick={toggleTheme}>
            {theme === "dark" ? "☀ Light" : "🌙 Dark"}
          </button>
          <Link className="admin-btn" to="/">
            Chat
          </Link>
          <button className="admin-btn" onClick={onLock}>
            Lock
          </button>
        </div>
      </header>

      <section className="admin-stats">
        {cards.map(([label, value]) => (
          <div className="admin-stat" key={label}>
            <div className="value">{value}</div>
            <div className="label">{label}</div>
          </div>
        ))}
      </section>

      <section className="admin-toolbar">
        <input className="admin-input" placeholder="Search name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="admin-input" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All users</option>
          <option value="online">Online</option>
          <option value="blocked">Blocked</option>
          <option value="nopass">No password set</option>
        </select>
        <button className="admin-btn primary" onClick={() => setDialog({ type: "add" })}>
          + Add user
        </button>
      </section>

      <section className="admin-users">
        {loading && <p className="admin-muted">Loading…</p>}
        {!loading && shown.length === 0 && <p className="admin-muted">No users match.</p>}
        {shown.map((user) => (
          <article className={`admin-user ${user.blocked ? "is-blocked" : ""}`} key={user._id}>
            <div className="admin-user-main">
              <div className="admin-user-name">
                {user.fullname}
                {user.online && <span className="badge online">Online</span>}
                {user.blocked && <span className="badge blocked">Blocked</span>}
                {!user.hasPassword && <span className="badge warn">No password</span>}
              </div>
              <div className="admin-muted">{user.email}</div>
              <div className="admin-user-meta">
                <span title={fmt(user.createdAt)}>Joined {ago(user.createdAt)}</span>
                <span title={fmt(user.lastLoginAt)}>Last login {ago(user.lastLoginAt)}</span>
                <span title={fmt(user.lastSeen)}>{user.online ? "Active now" : `Last seen ${ago(user.lastSeen)}`}</span>
                <span>{user.messagesSent} messages sent</span>
              </div>
            </div>
            <div className="admin-user-actions">
              <button className="admin-btn primary" onClick={() => setDialog({ type: "password", user })}>
                Reset password
              </button>
              <button className="admin-btn" onClick={() => setDialog({ type: "rename", user })}>
                Rename
              </button>
              <button className="admin-btn" onClick={() => setDialog({ type: "logout", user })}>
                Log out
              </button>
              <button className="admin-btn" onClick={() => setDialog({ type: "block", user })}>
                {user.blocked ? "Unblock" : "Block"}
              </button>
              <button className="admin-btn danger" onClick={() => setDialog({ type: "delete", user })}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </section>

      {dialog?.type === "add" && <AddUserDialog onClose={close} onSave={(form) => act(() => http.post("/users", form))} />}
      {dialog?.type === "password" && (
        <PasswordDialog user={u} onClose={close} onSave={(password) => act(() => http.post(`/users/${u._id}/password`, { password }))} />
      )}
      {dialog?.type === "rename" && (
        <RenameDialog user={u} onClose={close} onSave={(fullname) => act(() => http.patch(`/users/${u._id}`, { fullname }))} />
      )}
      {dialog?.type === "logout" && (
        <ConfirmDialog
          title="Log out everywhere"
          text={`${u.fullname} will be logged out on every device and must log in again.`}
          confirmLabel="Log out"
          onConfirm={() => act(() => http.post(`/users/${u._id}/logout`))}
          onClose={close}
        />
      )}
      {dialog?.type === "block" && (
        <ConfirmDialog
          title={u.blocked ? "Unblock user" : "Block user"}
          text={
            u.blocked
              ? `${u.fullname} will be able to log in again.`
              : `${u.fullname} will be logged out right away, can't log in, and is hidden from everyone's chat list.`
          }
          confirmLabel={u.blocked ? "Unblock" : "Block"}
          danger={!u.blocked}
          onConfirm={() => act(() => http.patch(`/users/${u._id}`, { blocked: !u.blocked }))}
          onClose={close}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title="Delete user"
          text={`Permanently delete ${u.fullname} (${u.email}) and all of their messages and chats? This can't be undone.`}
          confirmLabel="Delete forever"
          danger
          onConfirm={() => act(() => http.delete(`/users/${u._id}`))}
          onClose={close}
        />
      )}
    </div>
  );
}

export default function Admin() {
  const [adminKey, setAdminKey] = useState(readKey);
  const lock = useCallback(() => {
    saveKey("");
    setAdminKey("");
  }, []);
  return adminKey ? <Dashboard adminKey={adminKey} onLock={lock} /> : <AdminLogin onUnlock={setAdminKey} />;
}
