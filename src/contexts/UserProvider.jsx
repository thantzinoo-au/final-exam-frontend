//UserProvider.jsx

import { useContext, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  const API_URL = import.meta.env.VITE_API_URL;

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("session");
      if (saved) return JSON.parse(saved);
    } catch {}
    return { isLoggedIn: false, name: "", email: "", role: "" };
  });

  const login = async (email, password) => {
    //TODO: Implement your login mechanism here.
    try {
      const result = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
        credentials: "include",
      });

      if (result.status != 200) {
        console.log("Login failed with status:", result.status);
        return false;
      } else {
        const data = await result.json();
        const newUser = {
          isLoggedIn: true,
          name: data.name || "",
          email: email,
          role: data.role || "USER",
        };
        setUser(newUser);
        localStorage.setItem("session", JSON.stringify(newUser));
        return true;
      }
    } catch (error) {
      console.log("Login Exception: ", error);
      return false;
    }
  };

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include",
    });
    const newUser = { isLoggedIn: false, name: "", email: "", role: "" };
    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
