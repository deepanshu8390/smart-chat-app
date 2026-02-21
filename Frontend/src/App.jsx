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

  return (
    <Routes>
      <Route
        path="/"
        element={
          authUser ? (
            <div className="app-layout">
              <Logout />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                <LiveUsersBar />
                <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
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
      <AppRoutes />
      <Toaster />
    </ThemeProvider>
  );
}
