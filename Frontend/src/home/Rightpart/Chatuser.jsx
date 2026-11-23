import React, { useState, useEffect } from "react";
import useConversation from "../../statemanage/useConversation";
import { useSocketContext } from "../../context/SocketContext";

const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23f72585'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";

export default function Chatuser() {
  const { selectedConversation, setSelectedConversation } = useConversation();
  const { onlineUsers, socket } = useSocketContext();
  const [typingUser, setTypingUser] = useState(null);
  const receiverId = selectedConversation?._id;

  useEffect(() => {
    if (!socket || !receiverId) return;
    const onTyping = (data) => {
      if (data.userId === receiverId) setTypingUser(data.fullname || "User");
    };
    const onStop = (data) => {
      if (data.userId === receiverId) setTypingUser(null);
    };
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStop);
    return () => {
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStop);
      setTypingUser(null);
    };
  }, [socket, receiverId]);

  const isOnline = selectedConversation && onlineUsers.some((u) => u.userId === selectedConversation._id);
  const name = selectedConversation?.fullname || "User";

  return (
    <div className="chat-header">
      <button type="button" className="back-btn" onClick={() => setSelectedConversation(null)} aria-label="Back to chats">
        ←
      </button>
      <div className={`avatar-wrap ${isOnline ? "online" : ""}`}>
        <img src={defaultAvatar} alt="" />
      </div>
      <div>
        <div className="title">{name}</div>
        {typingUser ? (
          <div className="typing-indicator">{typingUser} is typing...</div>
        ) : (
          <div className="status">{isOnline ? "Online" : "Offline"}</div>
        )}
      </div>
    </div>
  );
}
