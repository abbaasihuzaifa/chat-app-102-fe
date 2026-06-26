import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import MessageInput from "./MessageInput.jsx";
import { formatMessageTime } from "../utils/formatTime.js";

const ChatWindow = ({ selectedUser, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const { authUser } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!selectedUser) return;
    setIsTyping(false);

    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/messages/${selectedUser._id}`);
        setMessages(data);
      } catch (error) {
        toast.error("Could not load messages");
      }
    };
    fetchMessages();
  }, [selectedUser]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      if (
        selectedUser &&
        (message.senderId === selectedUser._id || message.receiverId === selectedUser._id)
      ) {
        setMessages((prev) => [...prev, message]);
      }
    };

    const handleTyping = ({ senderId }) => {
      if (selectedUser && senderId === selectedUser._id) setIsTyping(true);
    };

    const handleStopTyping = ({ senderId }) => {
      if (selectedUser && senderId === selectedUser._id) setIsTyping(false);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
    };
  }, [socket, selectedUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!selectedUser) {
    return (
      <div className="chat-window empty-state">
        <span className="empty-mark" />
        <h2>Pick someone to talk to</h2>
        <p>Select a person from the list to open the conversation</p>
      </div>
    );
  }

  const isOnline = onlineUsers.includes(selectedUser._id);

  return (
    <div className="chat-window">
      <div className="chat-header">
        <button className="back-btn" onClick={onBack} aria-label="Back to list">
          ‹
        </button>
        <img src={selectedUser.avatar} alt={selectedUser.username} className="avatar" />
        <div>
          <p className="username">{selectedUser.username}</p>
          <p className="status">{isOnline ? "Online" : "Offline"}</p>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 && (
          <p className="empty-text">Say hello to start the conversation</p>
        )}
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`message-bubble ${msg.senderId === authUser._id ? "sent" : "received"}`}
          >
            <p>{msg.message}</p>
            <span className="time">{formatMessageTime(msg.createdAt)}</span>
          </div>
        ))}
        {isTyping && (
          <div className="message-bubble received typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        selectedUser={selectedUser}
        onMessageSent={(msg) => setMessages((prev) => [...prev, msg])}
        socket={socket}
        authUser={authUser}
      />
    </div>
  );
};

export default ChatWindow;
