import { useState, useRef } from "react";
import { useChatContext } from "../context/ChatContext";

function MessageInput() {
  const [message, setMessage] = useState("");
  const { sendChatMessage, connected, privateTarget } = useChatContext();
  const inputRef = useRef();

  const send = () => {
    if (!message.trim() || !connected) return;
    sendChatMessage(message.trim());
    setMessage("");
    inputRef.current?.focus();
  };

  return (
    <div className="message-input-bar">
      {privateTarget && (
        <div className="input-private-notice">
          🔒 Messaging <strong>{privateTarget}</strong> privately
        </div>
      )}
      <div className="input-row">
        <input
          ref={inputRef}
          id="message-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={
            !connected
              ? "Reconnecting..."
              : privateTarget
              ? `Private message to ${privateTarget}...`
              : "Type a message..."
          }
          disabled={!connected}
          className="message-input"
          autoFocus
        />
        <button
          id="send-button"
          onClick={send}
          disabled={!message.trim() || !connected}
          className={`send-button ${privateTarget ? "send-button-private" : ""}`}
        >
          {privateTarget ? "🔒 Send" : "Send ↑"}
        </button>
      </div>
    </div>
  );
}

export default MessageInput;