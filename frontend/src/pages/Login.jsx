import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "owner@demo.com", password: "Demo@123" });
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      nav("/orders");
    } catch (e) {
      setErr(e.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={submit} className="bg-white p-6 rounded shadow w-80 space-y-3">
        <h1 className="text-xl font-bold">StitchBook Login</h1>
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <input className="border p-2 w-full rounded" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
        <input className="border p-2 w-full rounded" type="password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" />
        <button className="bg-blue-600 text-white p-2 w-full rounded">Log in</button>
      </form>
    </div>
  );
}