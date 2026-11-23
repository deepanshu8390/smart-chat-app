import React, { useEffect, useRef } from "react";
import Message from "./Message";
import useGetMessage from "../../context/useGetMessage";
import useGetSocketMessage from "../../context/useGetSocketMessage";
import Loading from "../../components/Loading";

export default function Messages() {
  const { loading, messages } = useGetMessage();
  useGetSocketMessage(); // live messages while this chat is open
  const lastMsgRef = useRef();

  useEffect(() => {
    if (lastMsgRef.current) {
      lastMsgRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="messages-area">
      {messages.length > 0 ? (
        messages.map((message) => (
          <div key={message._id} className="message-row" ref={lastMsgRef}>
            <Message message={message} />
          </div>
        ))
      ) : (
        <p style={{ textAlign: "center", marginTop: "20%", color: "var(--text-secondary)" }}>
          Say Hi to start the conversation
        </p>
      )}
    </div>
  );
}
