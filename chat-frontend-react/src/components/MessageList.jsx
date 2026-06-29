import { useEffect, useRef } from "react";
import { useChatContext } from "../context/ChatContext";

function MessageList() {
  const { messages, username, privateTarget } = useChatContext();
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Filter messages based on current view
  const filteredMessages = messages.filter((msg) => {
    if (privateTarget) {
      // In private view: show private messages between me and target, plus system msgs
      if (msg.type === "PRIVATE") {
        return (
          (msg.user === username && msg.recipient === privateTarget) ||
          (msg.user === privateTarget && msg.recipient === username)
        );
      }
      return false;
    }
    // In general view: show all except private messages
    return msg.type !== "PRIVATE";
  });

  return (
    <div className="message-list custom-scrollbar" id="message-list">
      {filteredMessages.length === 0 && (
        <div className="message-empty">
          <div className="message-empty-icon">{privateTarget ? "🔒" : "🚀"}</div>
          <p className="message-empty-title">
            {privateTarget ? "No private messages yet" : "No messages yet"}
          </p>
          <p className="message-empty-sub">
            {privateTarget
              ? `Start a private conversation with ${privateTarget}`
              : "Be the first to say hello!"}
          </p>
        </div>
      )}

      {filteredMessages.map((msg, index) => {
        if (msg.type === "JOIN") {
          return (
            <div key={index} className="system-msg animate-fade-in">
              <div className="system-msg-join">
                🟢 {msg.user} joined the chat
                {msg.timestamp && <span className="system-timestamp">{msg.timestamp}</span>}
              </div>
            </div>
          );
        }

        if (msg.type === "LEAVE") {
          return (
            <div key={index} className="system-msg animate-fade-in">
              <div className="system-msg-leave">
                🔴 {msg.user} left the chat
                {msg.timestamp && <span className="system-timestamp">{msg.timestamp}</span>}
              </div>
            </div>
          );
        }

        if (msg.type !== "CHAT" && msg.type !== "PRIVATE") return null;

        const isOwn = msg.user === username;
        const isPrivate = msg.type === "PRIVATE";

        return (
          <div
            key={index}
            className={`msg-row ${isOwn ? "msg-row-own" : "msg-row-other"} animate-slide-up`}
          >
            <div className="msg-bubble-wrapper">
              {!isOwn && (
                <div className="msg-sender-info">
                  <div className="msg-avatar">
                    {msg.user.charAt(0).toUpperCase()}
                  </div>
                  <span className="msg-sender-name">{msg.user}</span>
                  {isPrivate && <span className="msg-private-tag">🔒 Private</span>}
                </div>
              )}
              <div
                className={`msg-bubble ${
                  isOwn
                    ? isPrivate
                      ? "msg-bubble-own-private"
                      : "msg-bubble-own"
                    : isPrivate
                    ? "msg-bubble-other-private"
                    : "msg-bubble-other"
                }`}
              >
                <div className="msg-content">{msg.message}</div>
                <div className="msg-meta">
                  {isPrivate && isOwn && (
                    <span className="msg-private-indicator">🔒 to {msg.recipient}</span>
                  )}
                  {msg.timestamp && (
                    <span className="msg-time">{msg.timestamp}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}

export default MessageList;