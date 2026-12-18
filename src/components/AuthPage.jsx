import React, { useState } from "react";
import db from "../db/database";

function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "employee" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const email = form.email.trim().toLowerCase();

      if (!email || !form.password) {
        setError("Enter your email and password.");
        return;
      }

      if (mode === "signup") {
        if (!form.name.trim()) {
          setError("Enter your full name.");
          return;
        }

        if (form.password.length < 6) {
          setError("Password must contain at least 6 characters.");
          return;
        }

        const existingUser = await db.users.where("email").equals(email).first();

        if (existingUser) {
          setError("An account with this email already exists.");
          return;
        }

        const id = await db.users.add({
          name: form.name.trim(),
          email,
          password: form.password,
          role: form.role,
          createdAt: new Date().toISOString()
        });

        onAuthSuccess({
          id,
          name: form.name.trim(),
          email,
          role: form.role
        });
      } else {
        const account = await db.users.where("email").equals(email).first();

        if (!account || account.password !== form.password) {
          setError("Invalid email or password.");
          return;
        }

        onAuthSuccess({
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role
        });
      }
    } catch (submitError) {
      console.error(submitError);
      setError("Unable to complete the request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode((current) => current === "login" ? "signup" : "login");
    setForm({ name: "", email: "", password: "", role: "employee" });
    setError("");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark">R</div>
        <p className="eyebrow">MEETING ROOM MANAGEMENT</p>
        <h1>RoomEase</h1>
        <p className="auth-description">
          {mode === "login" ? "Sign in to manage your workspace." : "Create an account to access RoomEase."}
        </p>

        <div className="auth-tabs">
          <button type="button" className={mode === "login" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("login"); setError(""); }}>Login</button>
          <button type="button" className={mode === "signup" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("signup"); setError(""); }}>Sign up</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "signup" && (
            <>
              <div className="field">
                <label htmlFor="auth-name">Full name</label>
                <input id="auth-name" name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="auth-role">Account role</label>
                <select id="auth-role" name="role" value={form.role} onChange={handleChange}>
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </>
          )}
          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input id="auth-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input id="auth-password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} required />
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button full-width" type="submit" disabled={busy}>
            {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "login" ? "New to RoomEase?" : "Already have an account?"}
          <button type="button" onClick={switchMode}>{mode === "login" ? "Create an account" : "Sign in"}</button>
        </p>
        <p className="auth-note">Local demonstration version. Do not use real passwords.</p>
      </section>
    </main>
  );
}

export default AuthPage;
