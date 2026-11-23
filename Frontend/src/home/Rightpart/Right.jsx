import React from "react";
import Chatuser from "./Chatuser";
import Messages from "./Messages";
import Typesend from "./Typesend";
import useConversation from "../../statemanage/useConversation";
import { useAuth } from "../../context/AuthProvider";

function NoChatSelected() {
  const [authUser] = useAuth();
  const name = authUser?.user?.fullname || "User";

  return (
    <div className="no-chat">
      <h1>
        Welcome <span className="highlight">{name}</span>
        <br />
        No chat selected. Start a conversation by selecting someone from the list.
      </h1>
    </div>
  );
}

export default function Right() {
  const { selectedConversation } = useConversation();

  return (
    <div className="right-panel">
      {!selectedConversation ? (
        <NoChatSelected />
      ) : (
        <>
          <Chatuser />
          <div className="messages-wrap">
            <Messages />
          </div>
          <Typesend />
        </>
      )}
    </div>
  );
}
