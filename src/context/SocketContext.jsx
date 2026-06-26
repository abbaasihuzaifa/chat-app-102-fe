import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { authUser } = useAuth();
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [, forceRender] = useState(0);

  useEffect(() => {
    if (authUser) {
      const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
        withCredentials: true,
      });
      socketRef.current = socket;
      forceRender((n) => n + 1);

      socket.emit("addUser", authUser._id);

      socket.on("getOnlineUsers", (users) => {
        setOnlineUsers(users);
      });

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    } else if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, [authUser]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
