import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import io from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined; // default: same origin as the page

const socketContext = createContext();

export const useSocketContext = () => useContext(socketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [authUser] = useAuth();

  useEffect(() => {
    if (authUser?.user?._id) {
      const s = io(SOCKET_URL, {
        query: {
          userId: authUser.user._id,
          fullname: authUser.user.fullname || "User",
        },
      });
      setSocket(s);
      s.on("getOnlineUsers", (users) => {
        setOnlineUsers(Array.isArray(users) ? users : []);
      });
      return () => {
        s.close();
        setSocket(null);
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
      setOnlineUsers([]);
    }
  }, [authUser?.user?._id]);

  return (
    <socketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </socketContext.Provider>
  );
};
