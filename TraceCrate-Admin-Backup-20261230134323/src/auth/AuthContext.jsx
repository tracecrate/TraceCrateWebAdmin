import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api";
import { token } from "../api/client";

const Context = createContext(null);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(!!token.get());
  useEffect(() => {
    const off = () => setLoggedIn(false);
    window.addEventListener("tc:logout", off);
    return () => window.removeEventListener("tc:logout", off);
  }, []);
  const login = async (values) => {
    token.set((await authApi.login(values)).access_token);
    setLoggedIn(true);
  };
  const logout = async () => {
    await authApi.logout().catch(() => {});
    token.clear();
    setLoggedIn(false);
  };
  return (
    <Context.Provider value={{ loggedIn, login, logout }}>
      {children}
    </Context.Provider>
  );
}
