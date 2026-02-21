import React from "react";
import User from "./User";
import useGetAllUsers from "../../context/useGetAllUsers";

export default function Users() {
  const [allUsers] = useGetAllUsers();

  return (
    <div className="user-list">
      <h2>Messages</h2>
      {allUsers.map((user) => (
        <User key={user._id} user={user} />
      ))}
    </div>
  );
}
