const UserCard = ({ user, isOnline, isSelected, onClick }) => {
  return (
    <div className={`user-card ${isSelected ? "selected" : ""}`} onClick={onClick}>
      <div className="avatar-wrapper">
        <img src={user.avatar} alt={user.username} className="avatar" />
        {isOnline && <span className="online-dot" />}
      </div>
      <div className="user-info">
        <p className="username">{user.username}</p>
        <p className="status">{isOnline ? "Online" : "Offline"}</p>
      </div>
    </div>
  );
};

export default UserCard;
