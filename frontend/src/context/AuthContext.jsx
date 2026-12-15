import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [role, setRole] = useState(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) return storedRole;
    return readStoredUser()?.role || null;
  });
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(token && user);

  const persistSession = (nextToken, nextUser) => {
    const nextRole = nextUser?.role || null;
    if (nextToken) {
      localStorage.setItem("token", nextToken);
    } else {
      localStorage.removeItem("token");
    }
    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("user");
    }
    if (nextRole) {
      localStorage.setItem("role", nextRole);
    } else {
      localStorage.removeItem("role");
    }
    setToken(nextToken || null);
    setUser(nextUser || null);
    setRole(nextRole);
  };

  const clearSession = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    setRole(null);
  };

  const extractSession = (responseData) => {
    const payload = responseData?.data ?? responseData ?? {};
    const nextToken = payload.token || payload.accessToken || null;
    const nextUser = payload.user || payload.profile || null;
    return { nextToken, nextUser };
  };

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const { nextToken, nextUser } = extractSession(response.data);
    persistSession(nextToken, nextUser);
    return { token: nextToken, user: nextUser };
  };

  const register = async (payload) => {
    const response = await api.post("/auth/register", payload);
    const { nextToken, nextUser } = extractSession(response.data);
    if (nextToken && nextUser) {
      persistSession(nextToken, nextUser);
    }
    return { token: nextToken, user: nextUser };
  };

  const logout = () => {
    clearSession();
  };

  const refreshProfile = async () => {
    if (!localStorage.getItem("token")) {
      clearSession();
      return null;
    }
    const response = await api.get("/auth/profile");
    const payload = response.data?.data ?? response.data ?? {};
    const nextUser = payload.user || payload.profile || payload;
    persistSession(localStorage.getItem("token"), nextUser);
    return nextUser;
  };

  const updateProfile = async (payload) => {
    const response = await api.put("/auth/profile", payload);
    const data = response.data?.data ?? response.data ?? {};
    const nextUser = data.user || data.profile || data;
    persistSession(localStorage.getItem("token"), nextUser);
    return nextUser;
  };

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        clearSession();
        setLoading(false);
        return;
      }
      try {
        await refreshProfile();
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const value = {
    user,
    token,
    role,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateProfile,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
