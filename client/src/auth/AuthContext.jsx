import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiRequest, clearToken, getToken, setToken } from "../api/client.js";

const AuthContext = createContext(null);
const USER_KEY = "smart-task-manager-user";

function readStoredUser() {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setAuthToken] = useState(getToken);
  const [user, setUser] = useState(readStoredUser);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const result = await apiRequest(endpoint, {
      method: "POST",
      body: credentials,
    });
    setToken(result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setAuthToken(result.token);
    setUser(result.user);
    return result;
  }, []);

  const login = useCallback(
    (credentials) => authenticate("/api/auth/login", credentials),
    [authenticate],
  );
  const register = useCallback(
    (credentials) => authenticate("/api/auth/register", credentials),
    [authenticate],
  );
  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(USER_KEY);
    setAuthToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, login, register, logout }),
    [token, user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
