import React from "react";
import useConversation from "../../statemanage/useConversation";
import { useSocketContext } from "../../context/SocketContext";

const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23f72585'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";

export default function User({ user }) {
  const { selectedConversation, setSelectedConversation } = useConversation();
  const { onlineUsers } = useSocketContext();
  const isSelected = selectedConversation?._id === user._id;
  const isOnline = onlineUsers.some((u) => u.userId === user._id);

  return (
    <div
      className={`user-item ${isSelected ? "selected" : ""}`}
      onClick={() => setSelectedConversation(user)}
      onKeyDown={(e) => e.key === "Enter" && setSelectedConversation(user)}
      role="button"
      tabIndex={0}
    >
      <div className={`avatar-wrap ${isOnline ? "online" : ""}`}>
        <img src={defaultAvatar} alt="" />
      </div>
      <div>
        <div className="name">{user.fullname}</div>
        <div className="email">{user.email}</div>
      </div>
    </div>
  );
}
