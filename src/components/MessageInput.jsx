import { useState, useRef } from "react";
import toast from "react-hot-toast";
import api from "../api/axios.js";

const MessageInput = ({ selectedUser, onMessageSent, socket, authUser }) => {
  const [text, setText] = useState("");
  const typingTimeout = useRef(null);

  const handleTyping = () => {
    if (!socket) return;
    socket.emit("typing", { receiverId: selectedUser._id, senderId: authUser._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { receiverId: selectedUser._id, senderId: authUser._id });
    }, 1500);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const { data } = await api.post(`/messages/send/${selectedUser._id}`, {
        message: text,
      });
      onMessageSent(data);
      setText("");
      clearTimeout(typingTimeout.current);
      socket?.emit("stopTyping", { receiverId: selectedUser._id, senderId: authUser._id });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send message");
    }
  };

  return (
    <form className="message-input-form" onSubmit={handleSend}>
      <input
        type="text"
        placeholder={`Message ${selectedUser.username}...`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          handleTyping();
        }}
      />
      <button type="submit" disabled={!text.trim()}>
        Send
      </button>
    </form>
  );
};

export default MessageInput;
