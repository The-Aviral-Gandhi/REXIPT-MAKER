import React, { useState, useEffect, useCallback } from "react";
import { onAuthChanged, logout, isFirebaseConfigured, User } from "./lib/firebase";
import { workspaceApi } from "./lib/api";
import Auth from "./components/Auth";
import OnboardingFlow from "./components/Onboarding";
import MainApp from "./components/MainApp";
import { Loader2 } from "lucide-react";

export type AppState = "loading" | "unauthenticated" | "onboarding" | "app";

export interface WorkspaceContext {
  id: string;
  name: string;
  gstin?: string;
  invoicePrefix: string;
  quotationPrefix: string;
  [key: string]: any;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export default function App() {
  const [state, setState] = useState<AppState>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceContext | null>(null);
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark" ||
        (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const loadWorkspace = useCallback(async () => {
    try {
      const ws = await workspaceApi.get();
      if (ws) {
        setWorkspace(ws);
        setState("app");
      } else {
        setState("onboarding");
      }
    } catch (err) {
      // If it's a config error (Firebase not configured), still show onboarding
      setState("onboarding");
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      // Demo mode - no real auth configured
      setState("unauthenticated");
      return;
    }

    const unsubscribe = onAuthChanged(async (firebaseUser: User | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
          photoURL: firebaseUser.photoURL || undefined,
        });
        await loadWorkspace();
      } else {
        setUser(null);
        setWorkspace(null);
        setState("unauthenticated");
      }
    });

    return () => unsubscribe();
  }, [loadWorkspace]);

  const handleAuthSuccess = async (firebaseUser: User) => {
    setUser({
      uid: firebaseUser.uid,
      email: firebaseUser.email || "",
      displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
      photoURL: firebaseUser.photoURL || undefined,
    });

    if (!isFirebaseConfigured()) {
      // Demo mode
      setState("onboarding");
      return;
    }

    await loadWorkspace();
  };

  const handleWorkspaceCreated = (ws: WorkspaceContext) => {
    setWorkspace(ws);
    setState("app");
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured()) {
      await logout();
    }
    setUser(null);
    setWorkspace(null);
    setState("unauthenticated");
  };

  if (state === "loading") {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (state === "unauthenticated") {
    return <Auth onSuccess={handleAuthSuccess} dark={dark} />;
  }

  if (state === "onboarding") {
    return (
      <OnboardingFlow
        user={user}
        onComplete={handleWorkspaceCreated}
        dark={dark}
      />
    );
  }

  return (
    <MainApp
      user={user!}
      workspace={workspace!}
      dark={dark}
      setDark={setDark}
      onLogout={handleLogout}
      onWorkspaceUpdate={setWorkspace}
    />
  );
}
