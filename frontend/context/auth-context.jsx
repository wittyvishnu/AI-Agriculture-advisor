"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import API from "@/lib/axios";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      verifyToken(storedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  async function verifyToken(tokenToVerify) {
    try {
      const res = await API.get("/api/auth/verify-token", {
        headers: { Authorization: `Bearer ${tokenToVerify}` },
      });
      if (res.data.valid) {
        setToken(tokenToVerify);
        setUser({ userId: res.data.userId });
      } else {
        localStorage.removeItem("token");
      }
    } catch {
      localStorage.removeItem("token");
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email, password) {
    const res = await API.post("/api/auth/login", { email, password });
    const newToken = res.data.token;
    localStorage.setItem("token", newToken);
    setToken(newToken);
    await verifyToken(newToken);
    router.push("/user/panel");
  }

  async function signup(name, email, password) {
    const res = await API.post("/api/auth/signup", { name, email, password });
    const newToken = res.data.token;
    localStorage.setItem("token", newToken);
    setToken(newToken);
    await verifyToken(newToken);
    router.push("/user/panel");
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    router.push("/auth/login");
  }

  return (
    <AuthContext.Provider
      value={{ token, user, isLoading, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
