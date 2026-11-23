import { useEffect } from "react";
import { useSocketContext } from "./SocketContext";
import useConversation from "../statemanage/useConversation.js";
import notificationSound from "../assets/notification.mp3";

// Listens for messages pushed by the server and adds them to the open chat live.
export default function useGetSocketMessage() {
  const { socket } = useSocketContext();
  const setMessage = useConversation((s) => s.setMessage);

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = (newMessage) => {
      // Read the open chat at arrival time, not from a stale closure
      const open = useConversation.getState().selectedConversation;
      if (!open || String(newMessage.senderId) !== String(open._id)) return;
      setMessage((prev) => (prev.some((m) => m._id === newMessage._id) ? prev : [...prev, newMessage]));
      new Audio(notificationSound).play().catch(() => {}); // browsers may block sound until the user interacts
    };
    socket.on("newMessage", onNewMessage);
    return () => socket.off("newMessage", onNewMessage);
  }, [socket, setMessage]);
}
