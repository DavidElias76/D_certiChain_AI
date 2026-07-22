import api from "../services/api";
import { useContext, useState, createContext, useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

export interface User {
  id: string;
  username: string;
  role: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: string;
  institutionName?: string;
}

interface VerifyResponse {
  user: User;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  register: (data: RegisterData) => Promise<void>;
  logIn: (data: LoginData) => Promise<any>;
  logOut: () => Promise<void>;
}

interface Props {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const response = await api.get<VerifyResponse>("/auth/verify", {
          withCredentials: true,
        });
        if (response?.data?.user) {
          setUser(response.data.user);
        } else {
          setLoading(false);
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const register = async (data: RegisterData): Promise<void> => {
    try {
      const response = await api.post("/auth/register", data, {
        withCredentials: true,
      });
      setUser(response.data.user);
    } catch (error) {
      console.error("Registration error", error);
      throw error;
    }
  };

  const logIn = async (data: LoginData): Promise<any> => {
    try {
      const response = await api.post("/auth/login", data, {
        withCredentials: true,
      });
      const userData = response?.data?.user || null;
      console.log(userData);
      setUser(userData);

      // Redirect based on role after login
      if (userData?.role === "systemAdmin") {
        navigate("/system/admin/dashboard", { replace: true });
      } else if (userData?.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }

      return response.data;
    } catch (error: any) {
      console.error("Login error", error);
      setUser(null);
      throw error;
    }
  };

  const logOut = async (): Promise<void> => {
    try {
      await api.post("/auth/logout", {}, { withCredentials: true });
      setUser(null);
    } catch {
      setUser(null); // Force logout even if API fails
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export default useAuth;