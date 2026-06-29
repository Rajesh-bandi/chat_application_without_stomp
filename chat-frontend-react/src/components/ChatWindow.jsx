import { useChatContext } from "../context/ChatContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

function ChatWindow() {
  const { username, onlineUsers, connected, leaveChat, privateTarget, setPrivateTarget } =
    useChatContext();

  return (
    <div className="chat-layout">
      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">
            <span>💬</span> Chat Room
          </h2>
          <div className="sidebar-status">
            <span className={`status-dot ${connected ? "online" : "offline"}`} />
            <span className="status-text">
              {connected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>

        <div className="sidebar-user-card">
          <div className="user-card-label">Logged in as</div>
          <div className="user-card-name">{username}</div>
        </div>

        <div className="sidebar-users">
          <div className="users-heading">
            Online — {onlineUsers.length}
          </div>
          <ul className="users-list" id="online-users-list">
            {onlineUsers.map((u) => (
              <li
                key={u}
                className={`user-item ${
                  u === username ? "user-item-self" : ""
                } ${privateTarget === u ? "user-item-active" : ""}`}
                onClick={() => {
                  if (u !== username) {
                    setPrivateTarget(privateTarget === u ? null : u);
                  }
                }}
                title={u !== username ? `Click to send private message to ${u}` : "You"}
              >
                <div className="user-avatar">
                  {u.charAt(0).toUpperCase()}
                </div>
                <span className="user-name">{u}</span>
                {u === username && <span className="user-badge">you</span>}
                {u !== username && privateTarget !== u && (
                  <span className="user-dm-hint">DM</span>
                )}
                {privateTarget === u && (
                  <span className="user-dm-active">● DM</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-footer">
          <button id="leave-button" onClick={leaveChat} className="leave-button">
            ← Leave Chat
          </button>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="chat-main">
        <header className="chat-header">
          <div className="chat-header-info">
            <h1 className="chat-header-title">
              {privateTarget ? (
                <>
                  🔒 Private Chat with{" "}
                  <span className="chat-header-highlight">{privateTarget}</span>
                </>
              ) : (
                "General Chat"
              )}
            </h1>
            <p className="chat-header-meta">
              {privateTarget
                ? "Only you and this person can see these messages"
                : `${onlineUsers.length} ${onlineUsers.length === 1 ? "member" : "members"} online`}
            </p>
          </div>
          <div className="chat-header-actions">
            {privateTarget && (
              <button
                className="back-to-general-btn"
                onClick={() => setPrivateTarget(null)}
              >
                ✕ Back to General
              </button>
            )}
            <div className="live-badge">
              <span className="live-dot" />
              <span>Live</span>
            </div>
          </div>
        </header>

        <MessageList />
        <MessageInput />
      </main>
    </div>
  );
}

export default ChatWindow;