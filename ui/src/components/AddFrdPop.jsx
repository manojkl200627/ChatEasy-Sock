import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Al from "./Al";
import Notpop from "./Notpop";
const bkuri = import.meta.env.VITE_BACK;

const AddFrdPop = ({ setadd, currentUser, contacts, onAdded }) => {
  const ref = useRef();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    const typed = email.trim().toLowerCase();
    const same = (u) => u.email?.toLowerCase() === typed;
    if (!typed) return setError("Enter your friend’s email.");
    if (contacts.some(same)) return setError("You’re already friends.");
    setBusy(true);
    setError("");
    try {
      // Check the account exists first, so a typo is never saved
      const { data: users } = await axios.get(`${bkuri}/api/users/allusers/${currentUser}`);
      const found = users.find(same);
      if (!found) return setError("No other account uses that email.");
      await axios.post(`${bkuri}/api/users/frds/${currentUser}`, { email: found.email });
      onAdded(found);
    } catch {
      setError("Couldn’t add your friend. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} className="card" onClose={() => setadd(false)}>
      <form onSubmit={add} noValidate>
        <h2>Add friend</h2>
        <input type="email" autoFocus aria-label="Friend’s email" placeholder="friend@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <Notpop text={error} />
        <div className="row">
          <button type="button" className="white" onClick={() => setadd(false)}>Close</button>
          <button className="mint" disabled={busy}>{busy ? <Al /> : "Add friend"}</button>
        </div>
      </form>
    </dialog>
  );
};
export default AddFrdPop;
