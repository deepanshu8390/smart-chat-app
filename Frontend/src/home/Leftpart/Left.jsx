import React from "react";
import Search from "./Search";
import Users from "./Users";

export default function Left() {
  return (
    <div className="left-panel">
      <h1>Chats</h1>
      <Search />
      <div className="users-section" style={{ minHeight: "calc(84vh - 10vh)" }}>
        <Users />
      </div>
    </div>
  );
}
