import { createContext, useContext, useState, useCallback } from "react";
import chatSocket from "../services/websocket";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [privateTarget, setPrivateTarget] = useState(null);

  const handleMessage = useCallback((data) => {
    switch (data.type) {
      case "USER_LIST":
        setOnlineUsers(data.users || []);
        break;
      case "ERROR":
        setError(data.message);
        if (!data.timestamp) {
          chatSocket.disconnect();
          setJoined(false);
          setConnected(false);
        }
        break;
      case "JOIN":
      case "LEAVE":
      case "CHAT":
      case "PRIVATE":
        setMessages((prev) => [...prev, data]);
        break;
      default:
        break;
    }
  }, []);

  const joinChat = useCallback(
    (user) => {
      setError("");
      setUsername(user);

      chatSocket.connect({
        onMessage: handleMessage,
        onOpen: () => {
          chatSocket.send({ type: "JOIN", user });
          setConnected(true);
          setJoined(true);
        },
        onClose: () => {
          setConnected(false);
        },
        onError: () => {
          setError("Connection failed. Please try again.");
          setConnected(false);
        },
      });
    },
    [handleMessage]
  );

  const leaveChat = useCallback(() => {
    chatSocket.disconnect();
    setJoined(false);
    setUsername("");
    setMessages([]);
    setOnlineUsers([]);
    setConnected(false);
    setError("");
    setPrivateTarget(null);
  }, []);

  const sendChatMessage = useCallback(
    (text) => {
      if (privateTarget) {
        const privateMsg = {
          type: "PRIVATE",
          user: username,
          message: text,
          recipient: privateTarget,
        };
        chatSocket.send(privateMsg);
        // Backend only sends to recipient, not back to sender — add local echo
        setMessages((prev) => [...prev, privateMsg]);
      } else {
        chatSocket.send({
          type: "CHAT",
          user: username,
          message: text,
        });
      }
    },
    [username, privateTarget]
  );

  const value = {
    username,
    joined,
    messages,
    onlineUsers,
    connected,
    error,
    privateTarget,
    joinChat,
    leaveChat,
    sendChatMessage,
    setError,
    setPrivateTarget,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
}
