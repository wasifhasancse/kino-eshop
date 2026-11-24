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
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: mode === "login" ? "Sign In" : "Create Account" }]} />

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="auth-layout">
          <div className="panel-card auth-card">
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab ${mode === "login" ? "is-active" : ""}`}
                onClick={() => { setMode("login"); setError(""); }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`auth-tab ${mode === "register" ? "is-active" : ""}`}
                onClick={() => { setMode("register"); setError(""); }}
              >
                Create Account
              </button>
            </div>

            <div style={{ marginBottom: 20 }}>
              <h1 style={{ fontSize: 28, marginBottom: 6 }}>
                {mode === "login" ? "Welcome back to KINO" : "Create your KINO account"}
              </h1>
              <p style={{ color: "var(--ink-muted)", fontSize: 14 }}>
                {mode === "login"
                  ? "Access your saved addresses, orders, reviews, or admin workspace."
                  : "Track deliveries, save addresses, and review your favorite pieces."}
              </p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                <span>{error}</span>
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="form-grid">
                <div className="form-field is-full">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    className="input"
                    type="email"
                    required
                    placeholder="nusrat@kino.com.bd"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div className="form-field is-full">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    className="input"
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                <div className="form-field is-full">
                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    <IconLock size={16} />
                    <span>Sign In</span>
                    <IconArrowRight size={16} />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="form-grid">
                <div className="form-field is-full">
                  <label htmlFor="reg-name">Full Name</label>
                  <input
                    id="reg-name"
                    className="input"
                    type="text"
                    required
                    placeholder="Ayesha Rahman"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    id="reg-email"
                    className="input"
                    type="email"
                    required
                    placeholder="ayesha@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
