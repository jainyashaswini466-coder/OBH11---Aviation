import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {

  const navigate = useNavigate()

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const [message, setMessage] = useState("");

  async function submit(e) {

    e.preventDefault();

    try {

      const response = await fetch("http://localhost:5000/signup", {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify(form)

      });

      const data = await response.json();

      setMessage(data.message);
      console.log(response.ok)
      if (!response.ok) return;

      navigate('/login');

    } catch { setMessage("Cannot connect to server"); }

  }

  return (
    <section className="signup-page panel">
      <span className="eyebrow">WELCOME ABOARD</span>
      <h1>Sign up</h1>
      <p>Create an account to start your journey.</p>
      <form onSubmit={submit}>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          placeholder="Your name"
          autoComplete="name"
          required
        />
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          placeholder="Create a password"
          autoComplete="new-password"
          required
        />
        <button className="button" type="submit">Register</button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  );
}