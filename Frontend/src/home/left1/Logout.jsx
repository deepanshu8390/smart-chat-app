import React, { useState } from "react";
import { TbLogout2 } from "react-icons/tb";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

export default function Logout() {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await axios.post("/api/user/logout", {}, { withCredentials: true });
      localStorage.removeItem("ChatApp");
      Cookies.remove("jwt");
      toast.success("Logged out successfully");
      window.location.reload();
    } catch (err) {
      toast.error("Error logging out");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="logout-strip">
      <button type="button" onClick={handleLogout} disabled={loading} aria-label="Logout">
        <TbLogout2 size={32} />
      </button>
    </div>
  );
}
