"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEMO_CREDENTIALS } from "../lib/seed-data";
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconDashboard,
  IconLock,
  IconShield,
  IconUser,
} from "./icons";
import { useStore } from "./storefront-context";
import { Breadcrumb } from "./ui";

export function LoginView({ nextPath = "" }) {
  const router = useRouter();
  const { currentUser, isAdmin, login, register, logout, pushToast } = useStore();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  function redirectAfterAuth(user) {
    const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : "";
    if (safeNext) {
      router.push(safeNext);
    } else if (user.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/account");
    }
  }

  function handleLogin(event) {
    event.preventDefault();
    setError("");
    const result = login(email, password);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    redirectAfterAuth(result.user);
  }

  function handleRegister(event) {
    event.preventDefault();
    setError("");
    const result = register({ name, email, password, phone });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    redirectAfterAuth(result.user);
  }

  function quickDemoSignIn(roleKey) {
    const cred = DEMO_CREDENTIALS[roleKey];
    setEmail(cred.email);
    setPassword(cred.password);
    setMode("login");
    setError("");
    const result = login(cred.email, cred.password);
    if (result.ok) {
      redirectAfterAuth(result.user);
    } else {
      setError(result.message);
    }
  }

  function copyValue(key, text) {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    pushToast("Copied to clipboard", "success");
    window.setTimeout(() => setCopiedKey(""), 1400);
  }

  if (currentUser) {
    return (
      <>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Account" }]} />
        <section className="container" style={{ padding: "24px 24px 72px" }}>
          <div className="panel-card" style={{ maxWidth: 540, margin: "0 auto", textAlign: "center", padding: 36 }}>
            <div className="profile-avatar is-lg" style={{ margin: "0 auto 14px" }}>
              {currentUser.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <h2>Signed in as {currentUser.name}</h2>
            <p style={{ color: "var(--ink-muted)", margin: "6px 0 18px" }}>
              {currentUser.email} · <span className={`badge ${isAdmin ? "badge-accent" : "badge-success"}`}>{isAdmin ? "Admin" : currentUser.tier}</span>
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/account" className="btn btn-primary">
                <IconUser size={15} /> Go to My Profile
              </Link>
              {isAdmin && (
                <Link href="/admin" className="btn btn-dark">
                  <IconDashboard size={15} /> Open Admin Dashboard
                </Link>
              )}
              <button type="button" className="btn btn-outline" onClick={logout}>
                Sign Out
              </button>
            </div>
