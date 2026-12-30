import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("task_tracker_token", data.token);
      navigate("/", { replace: true });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">TASK TRACKER</p><h1>Welcome back</h1><p className="muted">Log in to manage your tasks.</p>
    {error && <p className="error">{error}</p>}
    <label>Email<input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
    <label>Password<input type="password" autoComplete="current-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>
    <button className="full" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
    <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
  </form></main>;
}
