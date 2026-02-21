import React from "react";

export default function Message({ message }) {
  let authUser;
  try {
    authUser = JSON.parse(localStorage.getItem("ChatApp"));
  } catch {
    authUser = null;
  }
  const itsMe = message.senderId === authUser?.user?._id || message.senderId?._id === authUser?.user?._id;
  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div className={itsMe ? "message-row me" : "message-row other"}>
      <div className="chat-bubble">
        {message.message}
        <div className="chat-footer">{time}</div>
      </div>
    </div>
  );
}
