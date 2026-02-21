import React from "react";
import { useSocketContext } from "../context/SocketContext";
import { useAuth } from "../context/AuthProvider";

export default function LiveUsersBar() {
  const { onlineUsers } = useSocketContext();
  const [authUser] = useAuth();
  const currentId = authUser?.user?._id;

  return (
    <div className="live-users-bar">
      <span className="count">Live: {onlineUsers.length} user(s)</span>
      <div className="live-names">
        {onlineUsers.map((u) => (
          <span key={u.userId}>
            {u.userId === currentId ? "You" : u.fullname}
          </span>
        ))}
      </div>
    </div>
  );
}
