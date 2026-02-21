import React, { useState, useRef } from "react";
import { IoSend } from "react-icons/io5";
import useSendMessage from "../../context/useSendMessage";
import useConversation from "../../statemanage/useConversation";
import { useSocketContext } from "../../context/SocketContext";

const TYPING_DELAY_MS = 500;

export default function Typesend() {
  const [message, setMessage] = useState("");
  const { sendMessages } = useSendMessage();
  const { selectedConversation } = useConversation();
  const { socket } = useSocketContext();
  const typingTimeoutRef = useRef(null);

  const emitTyping = () => {
    if (socket && selectedConversation?._id) {
      socket.emit("typing", selectedConversation._id);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("stopTyping", selectedConversation._id);
        typingTimeoutRef.current = null;
      }, TYPING_DELAY_MS);
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    emitTyping();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (socket && selectedConversation?._id) {
      socket.emit("stopTyping", selectedConversation._id);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
    await sendMessages(message);
    setMessage("");
  };

  return (
    <div className="type-send">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Type here"
          value={message}
          onChange={handleChange}
        />
        <button type="submit" aria-label="Send">
          <IoSend size={28} />
        </button>
      </form>
    </div>
  );
}
