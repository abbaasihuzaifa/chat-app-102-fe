import { useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";

const Chat = () => {
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div className={`chat-page ${selectedUser ? "chat-open" : ""}`}>
      <Sidebar selectedUser={selectedUser} setSelectedUser={setSelectedUser} />
      <ChatWindow selectedUser={selectedUser} onBack={() => setSelectedUser(null)} />
    </div>
  );
};

export default Chat;
