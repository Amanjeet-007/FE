import { useCallback, useMemo, useRef } from "react";
import { useDispatch } from "react-redux";
import { logout } from "../redux/features/auth.js";
import { clearUser, setUser } from "../redux/features/user.js";

const expiryDuration = 7 * 24 * 60 * 60 * 1000; // 7 days session

// Global in-memory cache to guarantee STABLE reference across renders
let cachedSessionRaw = null;
let cachedUserData = null;
let cachedToken = null;

export default function useSession() {
  const dispatch = useDispatch();

  const saveSession = useCallback(
    (userData, token = null) => {
      if (!userData) return null;

      const finalToken = token || userData.token || cachedToken;
      const sessionData = {
        user: userData,
        token: finalToken,
        expiryTime: Date.now() + expiryDuration,
      };

      const raw = JSON.stringify(sessionData);
      localStorage.setItem("session", raw);

      // Update cache
      cachedSessionRaw = raw;
      cachedUserData = userData;
      cachedToken = finalToken;

      dispatch(setUser(userData));
    },
    [dispatch]
  );

  const getSession = useCallback(() => {
    const sessionStr = localStorage.getItem("session");

    if (!sessionStr) {
      if (cachedUserData !== null) {
        cachedUserData = null;
        cachedSessionRaw = null;
        cachedToken = null;
        dispatch(logout());
        dispatch(clearUser());
      }
      return null;
    }

    // Return stable cached object if raw string hasn't changed
    if (sessionStr === cachedSessionRaw && cachedUserData) {
      return cachedUserData;
    }

    try {
      const data = JSON.parse(sessionStr);
      const now = Date.now();

      if (now >= data.expiryTime) {
        localStorage.removeItem("session");
        cachedUserData = null;
        cachedSessionRaw = null;
        cachedToken = null;
        dispatch(logout());
        dispatch(clearUser());
        return null;
      }

      cachedSessionRaw = sessionStr;
      cachedUserData = data.user;
      cachedToken = data.token;
      return cachedUserData;
    } catch (e) {
      localStorage.removeItem("session");
      cachedUserData = null;
      cachedSessionRaw = null;
      cachedToken = null;
      return null;
    }
  }, [dispatch]);

  const getToken = useCallback(() => {
    if (cachedToken) return cachedToken;
    try {
      const sessionStr = localStorage.getItem("session");
      if (!sessionStr) return null;
      const data = JSON.parse(sessionStr);
      cachedToken = data.token || data.user?.token || null;
      return cachedToken;
    } catch (e) {
      return null;
    }
  }, []);

  const removeSession = useCallback(() => {
    localStorage.removeItem("session");
    cachedUserData = null;
    cachedSessionRaw = null;
    cachedToken = null;
    dispatch(logout());
    dispatch(clearUser());
  }, [dispatch]);

  return { saveSession, getSession, getToken, removeSession };
}