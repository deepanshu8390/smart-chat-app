import React from "react";
import Left from "./home/Leftpart/Left";
import Right from "./home/Rightpart/Right";
import Signup from "./components/Signup";
import Login from "./components/Login";
import { useAuth } from "./context/AuthProvider";
import { Toaster } from "react-hot-toast";
import Logout from "./home/left1/Logout";
import { Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import LiveUsersBar from "./components/LiveUsersBar";
import useConversation from "./statemanage/useConversation";
import Admin from "./admin/Admin";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme}>
      {theme === "dark" ? "☀ Light" : "🌙 Dark"}
    </button>
  );
}

function AppRoutes() {
  const [authUser] = useAuth();
  const { selectedConversation } = useConversation();

  return (
    <Routes>
      <Route
        path="/"
        element={
          authUser ? (
            <div className="app-layout">
              <Logout />
              <div className="app-main">
                <LiveUsersBar />
                {/* On phones only one panel shows: the list, or the open chat */}
                <div className={`chat-body ${selectedConversation ? "has-chat" : ""}`}>
                  <Left />
                  <Right />
                </div>
              </div>
              <ThemeToggle />
            </div>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/login"
        element={authUser ? <Navigate to="/" /> : <Login />}
      />
      <Route path="/admin" element={<Admin />} />
      <Route
        path="/signup"
        element={authUser ? <Navigate to="/" /> : <Signup />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      {/* Toaster first so it is listening before any page shows a toast on load */}
      <Toaster />
      <AppRoutes />
    </ThemeProvider>
  );
}
