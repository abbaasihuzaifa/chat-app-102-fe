import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import UserCard from "./UserCard.jsx";

const Sidebar = ({ selectedUser, setSelectedUser }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const { authUser, logout } = useAuth();
  const { onlineUsers } = useSocket();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get("/users");
        setUsers(data);
      } catch (error) {
        toast.error("Could not load users");
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand">
          <span className="brand-mark" />
          <span className="brand-name">ChatSphere</span>
        </div>
        <button className="logout-btn" onClick={logout} title="Log out">
          ⎋
        </button>
      </div>

      <div className="me-row">
        <img src={authUser.avatar} alt={authUser.username} className="avatar" />
        <span>{authUser.username}</span>
      </div>

      <input
        className="search-input"
        type="text"
        placeholder="Find a person..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="user-list">
        {filteredUsers.length === 0 && (
          <p className="empty-text">No one here yet — invite a friend to join</p>
        )}
        {filteredUsers.map((user) => (
          <UserCard
            key={user._id}
            user={user}
            isOnline={onlineUsers.includes(user._id)}
            isSelected={selectedUser?._id === user._id}
            onClick={() => setSelectedUser(user)}
          />
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
