import { ChatProvider, useChatContext } from "./context/ChatContext";
import JoinForm from "./components/JoinForm";
import ChatWindow from "./components/ChatWindow";
import "./App.css";

function AppContent() {
  const { joined } = useChatContext();

  return (
    <div className="app-root">
      {!joined ? <JoinForm /> : <ChatWindow />}
    </div>
  );
}

function App() {
  return (
    <ChatProvider>
      <AppContent />
    </ChatProvider>
  );
}

export default App;