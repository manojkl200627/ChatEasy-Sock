import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import AuthShell from "./AuthShell";
import Al from "./Al";
import Notpop from "./Notpop";
const bkuri = import.meta.env.VITE_BACK;

const Lc = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError("Enter your email and password.");
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${bkuri}/api/users/login`, { email, password });
      if (data.status !== "t") return setError(data.mess);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.FoundUser));
      navigate("/");
    } catch {
      setError("Couldn’t reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <form className="card form" onSubmit={submit} noValidate>
        <h2>Log in</h2>
        {state?.email && !error && <Notpop ok text="Account created. Log in to start." />}
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password
          <span className="pass">
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="white" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </span>
        </label>
        <Notpop text={error} />
        <button disabled={loading}>{loading ? <Al /> : "Log in"}</button>
        <button type="button" className="pink" onClick={() => navigate("/register")}>Create an account</button>
      </form>
    </AuthShell>
  );
};
export default Lc;
