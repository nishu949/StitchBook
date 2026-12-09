import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Customers() {
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "" });

  const load = async () => {
    const { data } = await api.get(`/customers?q=${q}`);
    setList(data);
  };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post("/customers", form);
    setForm({ name: "", phone: "" });
    load();
  };

  return (
    <div
      className="stitchbook-shell flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(246, 242, 234, 0.45), rgba(48, 41, 35, 0.30)), url('/images/login_background.png')",
      }}
    >
    <div className="space-y-9">
      <h2 className="text-2xl font-semibold tracking-tight text-espresso">Customers</h2>
      <form onSubmit={add} className="flex flex-col gap-3 rounded-xl border border-line bg-paper p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:p-5">
        <input className="min-w-0 flex-1 rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass" placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="min-w-0 flex-1 rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass" placeholder="Phone" value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <button className="rounded-lg bg-espresso px-5 py-3 text-sm font-semibold text-white transition hover:bg-coffee">Add</button>
      </form>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="min-w-0 flex-1 rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass" placeholder="Search name or phone"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="rounded-lg border border-line bg-coffee px-5 py-3 text-sm font-semibold text-white transition hover:bg-espresso">Search</button>
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
        {list.map((c) => (
          <li key={c._id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span>{c.name} — {c.phone}</span>
            <Link className="text-sm font-semibold text-leather underline-offset-4 hover:underline" to={`/customers/${c._id}/measurements`}>Measurements</Link>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}