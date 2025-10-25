/* eslint-disable @typescript-eslint/no-explicit-any */
import { CircularProgress } from "@mui/material";
import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import {
  getMyProfile,
  getUserFromLocalStorage,
  removeUserFromLocalStorage,
} from "../api/auth.api";
import { getToken, removeToken } from "../api/axiosClient";
import { decryptResponse } from "../utils/decryptResponse";

const AuthContext = createContext<unknown>(null);

export type AuthContextType = {
  user: any;
  login: (user: any) => void;
  logout: () => void;
  setUser: (user: any | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
};

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any | null>(null);

  const login = (hashedUser: string) => {
    const userUnhashed = decryptResponse(hashedUser);
    setUser(userUnhashed);
    setLoading(false);
  };

  const logout = () => {
    removeToken();
    removeUserFromLocalStorage();
    setUser(null);
    window.location.replace("/login");
  };

  const checkFunc = useCallback(async () => {
    const lsUser = getUserFromLocalStorage();
    const token = getToken();

    if (lsUser && token) {
      setUser(lsUser);
      setLoading(false);
      return;
    }

    if (!lsUser && !token) {
      const publicRoutes = ["/login", "/register"];
      const currentPath = window.location.pathname;

      if (!publicRoutes.includes(currentPath)) {
        window.location.replace("/login");
      }

      setLoading(false);
      return;
    }

    if (!lsUser && token) {
      try {
        const res = await getMyProfile();
        if (res && res.user) {
          setUser(res.user);
        }
      } catch (error: any) {
        toast.error(error?.response?.data?.error || error.message);
        removeToken();
        window.location.href = "/login";
      } finally {
        setLoading(false);
      }
    }

    if (lsUser && !token) {
      removeUserFromLocalStorage();
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkFunc();
  }, [checkFunc]);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        setUser,
        loading,
        setLoading,
      }}
    >
      {loading ? <CircularProgress /> : children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
