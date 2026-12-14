import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import io from "socket.io-client";
import { endSession } from "../utils/session";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined; // default: same origin as the page

// Errors the server's socket auth sends when the login is no longer valid
const AUTH_ERRORS = /log in|blocked|not found/i;

const socketContext = createContext();

export const useSocketContext = () => useContext(socketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [authUser] = useAuth();
  const userId = authUser?.user?._id;

  useEffect(() => {
    if (!userId) {
      setOnlineUsers([]);
      return;
    }
    // The server identifies the user from the login cookie
    const s = io(SOCKET_URL, { withCredentials: true });
    setSocket(s);
    s.on("getOnlineUsers", (users) => setOnlineUsers(Array.isArray(users) ? users : []));
    s.on("forceLogout", ({ reason } = {}) => endSession(reason || "You were logged out"));
    s.on("connect_error", (err) => {
      if (AUTH_ERRORS.test(err.message)) endSession(err.message);
    });
    return () => {
      s.close();
      setSocket(null);
    };
  }, [userId]);

  return (
    <socketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </socketContext.Provider>
  );
};
