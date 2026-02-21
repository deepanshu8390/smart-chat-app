import React, { createContext, useContext, useState } from "react";

export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const saved = localStorage.getItem("ChatApp");
  const [authUser, setAuthUser] = useState(() => {
    if (!saved) return undefined;
    try {
      return JSON.parse(saved);
    } catch {
      return undefined;
    }
  });
  return (
    <AuthContext.Provider value={[authUser, setAuthUser]}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
