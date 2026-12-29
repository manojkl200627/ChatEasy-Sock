import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import AddFrdPop from "./AddFrdPop";
import Notpop from "./Notpop";
const bkuri = import.meta.env.VITE_BACK;

const Hc = () => {
  const nav = useNavigate();
  const [currentUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null")?._id);
  const [contacts, setContacts] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [unread, setUnread] = useState({});
  const [query, setQuery] = useState("");
  const [live, setLive] = useState(false);
  const [add, setadd] = useState(false);
  const [error, setError] = useState("");
  const socket = useRef();
  const chatId = useRef();
  const end = useRef();

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => {
    if (!currentUser) return;
    axios.get(`${bkuri}/api/users/getfrd/${currentUser}`)
      .then(({ data }) => setContacts(data))
      .catch(() => setError("Couldn’t load your friends. Refresh to retry."));
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const s = io(bkuri, { transports: ["websocket", "polling"] });
    socket.current = s;
    // Register on every connect, so messages still arrive after a reconnect
    s.on("connect", () => { setLive(true); s.emit("add-user", currentUser); });
    s.on("disconnect", () => setLive(false));
    s.on("msg-receive", (data) => {
      if (data.from === currentUser) return;
      if (data.from === chatId.current) setMessages((p) => [...p, { fromSelf: false, message: data.message }]);
      else setUnread((u) => ({ ...u, [data.from]: (u[data.from] || 0) + 1 }));
    });
    return () => s.disconnect();
  }, [currentUser]);

  useEffect(() => {
    chatId.current = currentChat?._id;
    if (!currentChat) return;
    let stale = false;
    axios.post(`${bkuri}/api/mes/getmsg`, { from: currentUser, to: currentChat._id })
      .then(({ data }) => !stale && setMessages(data))
      .catch(() => !stale && setError("Couldn’t load this chat."));
    return () => { stale = true; };
  }, [currentChat, currentUser]);

  const openChat = (u) => {
    setUnread((n) => ({ ...n, [u._id]: 0 }));
    if (u._id === currentChat?._id) return;
    setMessages([]);
    setNewMessage("");
    setError("");
    setCurrentChat(u);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || !currentChat) return;
    const to = currentChat._id;
    const temp = { fromSelf: true, message: text };
    setMessages((p) => [...p, temp]);
    setNewMessage("");
    setError("");
    try {
      await axios.post(`${bkuri}/api/mes/addmsg`, { from: currentUser, to, message: text });
      socket.current.emit("send-msg", { from: currentUser, to, message: text });
    } catch {
      setMessages((p) => p.filter((m) => m !== temp));
      if (chatId.current === to) setNewMessage(text);
      setError("Message not sent. Try again.");
    }
  };

  const logout = () => {
    socket.current?.disconnect();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/login");
  };

  const shown = contacts.filter((u) => u.name?.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="app">
      <header className="card top">
        <h1 className="logo">ChatEasy</h1>
        <span className={live ? "pill" : "pill off"}>{live ? "Connected" : "Connecting"}</span>
        <button className="white" onClick={logout}>Log out</button>
      </header>

      <main className={currentChat ? "panes open" : "panes"}>
        <aside className="card side">
          <input placeholder="Search friends" aria-label="Search friends" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="friends">
            {shown.map((u) => (
              <button key={u._id} className={currentChat?._id === u._id ? "friend active" : "friend"} onClick={() => openChat(u)}>
                <span className="face">{u.name?.[0]}</span>
                {u.name}
                {unread[u._id] > 0 && <span className="badge">{unread[u._id]}</span>}
              </button>
            ))}
            {!shown.length && <p className="empty">{query ? "No match." : "No friends yet."}</p>}
          </div>
          <button className="mint" onClick={() => setadd(true)}>+ Add friend</button>
          {!currentChat && <Notpop text={error} />}
        </aside>

        <section className="card chat">
          {currentChat ? (
            <>
              <div className="head">
                <button className="back white" onClick={() => setCurrentChat(null)}>Back</button>
                <span className="face">{currentChat.name?.[0]}</span>
                {currentChat.name}
              </div>
              <div className="log">
                {messages.map((m, i) => (
                  <div key={i} className={m.fromSelf ? "msg me" : "msg"}>{m.message}</div>
                ))}
                {!messages.length && <p className="empty">No messages yet. Say hi!</p>}
                <div ref={end} />
              </div>
              <Notpop text={error} />
              <div className="emojis">
                {["👋", "😂", "❤️", "🔥", "👍"].map((x) => (
                  <button type="button" key={x} onClick={() => setNewMessage((t) => t + x)}>{x}</button>
                ))}
              </div>
              <form className="send" onSubmit={handleSend}>
                <input placeholder="Type a message" aria-label="Message" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
                <button className="pink" disabled={!newMessage.trim()}>Send</button>
              </form>
            </>
          ) : (
            <div className="empty">
              <h2>Pick a friend</h2>
              <p>Choose someone from your list to start chatting.</p>
            </div>
          )}
        </section>
      </main>

      {add && (
        <AddFrdPop setadd={setadd} currentUser={currentUser} contacts={contacts}
          onAdded={(u) => { setContacts((c) => [...c, u]); setQuery(""); setadd(false); openChat(u); }} />
      )}
    </div>
  );
};

export default Hc;
