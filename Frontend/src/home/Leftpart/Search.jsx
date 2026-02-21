import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import useGetAllUsers from "../../context/useGetAllUsers";
import useConversation from "../../statemanage/useConversation";
import toast from "react-hot-toast";

export default function Search() {
  const [search, setSearch] = useState("");
  const [allUsers] = useGetAllUsers();
  const { setSelectedConversation } = useConversation();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    const user = allUsers.find((u) =>
      u.fullname?.toLowerCase().includes(search.toLowerCase())
    );
    if (user) {
      setSelectedConversation(user);
      setSearch("");
    } else {
      toast.error("User not found");
    }
  };

  return (
    <div className="search-form">
      <form onSubmit={handleSubmit}>
        <label>
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <button type="submit" aria-label="Search">
          <FaSearch size={24} />
        </button>
      </form>
    </div>
  );
}
