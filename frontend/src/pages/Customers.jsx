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
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Customers</h2>
      <form onSubmit={add} className="flex gap-2 flex-wrap">
        <input className="border p-2 rounded" placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="border p-2 rounded" placeholder="Phone" value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <button className="bg-blue-600 text-white px-4 rounded">Add</button>
      </form>
      <div className="flex gap-2">
        <input className="border p-2 rounded flex-1" placeholder="Search name or phone"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="bg-gray-700 text-white px-4 rounded">Search</button>
      </div>
      <ul className="divide-y bg-white rounded shadow">
        {list.map((c) => (
          <li key={c._id} className="p-3 flex justify-between">
            <span>{c.name} — {c.phone}</span>
            <Link className="text-blue-600" to={`/customers/${c._id}/measurements`}>Measurements</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}