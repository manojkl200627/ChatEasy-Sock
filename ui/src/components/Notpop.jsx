const Notpop = ({ text, ok }) =>
  text ? <p className={ok ? "note ok" : "note"} role="alert">{text}</p> : null;
export default Notpop;
