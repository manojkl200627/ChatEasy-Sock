import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AuthShell from "./AuthShell";
import Al from "./Al";
import Notpop from "./Notpop";
const bkuri = import.meta.env.VITE_BACK;

const Rc = () => {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return setError("Fill in all three fields.");
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${bkuri}/api/users/register`, form);
      if (data.status !== "t") return setError(data.mess);
      nav("/login", { state: { email: form.email } });
    } catch {
      setError("Couldn’t reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <form className="card form" onSubmit={submit} noValidate>
        <h2>Register</h2>
        <label>Name<input value={form.name} onChange={set("name")} /></label>
        <label>Email<input type="email" value={form.email} onChange={set("email")} /></label>
        <label>Password
          <span className="pass">
            <input type={show ? "text" : "password"} value={form.password} onChange={set("password")} />
            <button type="button" className="white" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </span>
        </label>
        <Notpop text={error} />
        <button disabled={loading}>{loading ? <Al /> : "Create account"}</button>
        <button type="button" className="pink" onClick={() => nav("/login")}>I have an account</button>
      </form>
    </AuthShell>
  );
};
export default Rc;
