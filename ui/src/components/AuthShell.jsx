const AuthShell = ({ children }) => (
  <main className="auth">
    <section className="hero">
      <h1>ChatEasy</h1>
      <div className="demo" aria-hidden="true">
        <p className="msg">Hey! You there? 👋</p>
        <p className="msg me" style={{ animationDelay: ".5s" }}>Yep, just logged in.</p>
        <p className="msg" style={{ animationDelay: "1s" }}>Perfect. Let’s chat 🎉</p>
      </div>
    </section>
    {children}
  </main>
);
export default AuthShell;
