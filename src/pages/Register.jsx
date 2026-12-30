import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("task_tracker_token", data.token);
      navigate("/", { replace: true });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">TASK TRACKER</p><h1>Create account</h1><p className="muted">A clear space for your next steps.</p>
    {error && <p className="error">{error}</p>}
    <label>Name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} minLength="2" maxLength="80" required /></label>
    <label>Email<input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
    <label>Password<input type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /><small>Use at least 8 characters.</small></label>
    <button className="full" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
    <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
  </form></main>;
}
