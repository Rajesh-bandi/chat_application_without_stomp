import { useState } from "react";
import { useChatContext } from "../context/ChatContext";

function JoinForm() {
  const [input, setInput] = useState("");
  const { joinChat, error, setError } = useChatContext();

  const handleJoin = () => {
    if (!input.trim()) return;
    setError("");
    joinChat(input.trim());
  };

  return (
    <div className="join-page">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="join-card">
        <div className="join-header">
          <div className="join-icon">💬</div>
          <h1 className="join-title">WebSocket Chat</h1>
          <p className="join-subtitle">Connect instantly with everyone</p>
        </div>

        {error && (
          <div className="join-error">
            ⚠️ {error}
          </div>
        )}

        <div className="join-form">
          <div className="join-input-wrapper">
            <span className="join-input-icon">👤</span>
            <input
              id="username-input"
              type="text"
              placeholder="Choose a username..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              className="join-input"
              autoFocus
            />
          </div>

          <button
            id="join-button"
            onClick={handleJoin}
            disabled={!input.trim()}
            className="join-button"
          >
            Join Chat →
          </button>
        </div>

        <p className="join-footer">Powered by WebSocket • Real-time messaging</p>
      </div>
    </div>
  );
}

export default JoinForm;