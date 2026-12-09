import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function NewOrder() {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [garment, setGarment] = useState("Blouse");
  const [latest, setLatest] = useState(null);
  const [form, setForm] = useState({ deliveryDate: "", price: "", advance: "", assignedTo: "" });
  const [err, setErr] = useState("");
  const nav = useNavigate();
 const [staffList, setStaffList] = useState([]);
  useEffect(() => {
    api.get("/customers").then(({ data }) => setCustomers(data));
    api.get("/staff").then(({ data }) => setStaffList(data)).catch((error) => {
      setErr(error.response?.data?.message || "Unable to load staff list");
    });
  }, []);

  // Auto-fill preview: whenever customer+garment changes, fetch latest measurement
  useEffect(() => {
    if (!customerId) return setLatest(null);
    api.get(`/customers/${customerId}/measurements?garment=${garment}&latest=true`)
      .then(({ data }) => setLatest(data));
  }, [customerId, garment]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/orders", { customerId,measurementSetId: latest?._id, garmentType: garment, ...form });
      nav("/orders");
    } catch (e) {
      setErr(e.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">New Order</h2>
      {err && <p className="text-red-600">{err}</p>}
      <form onSubmit={submit} className="bg-white p-4 rounded shadow space-y-3">
        <label className="block">Customer
          <select className="border p-2 rounded w-full" value={customerId}
            onChange={(e) => setCustomerId(e.target.value)} required>
            <option value="">-- select --</option>
            {customers.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>)}
          </select>
        </label>

        <label className="block">Garment
          <select className="border p-2 rounded w-full" value={garment} onChange={(e) => setGarment(e.target.value)}>
            {["Blouse", "Kurta", "Shirt"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>

        <div className="bg-gray-50 p-3 rounded">
          <p className="text-sm text-gray-600">Auto-filled latest measurements:</p>
          <p className="font-mono text-sm">{latest ? JSON.stringify(latest.values) : "No measurements found — add first"}</p>
        </div>

        <label className="block">Delivery Date
          <input type="date" className="border p-2 rounded w-full" value={form.deliveryDate}
            onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} required />
        </label>
        <label className="block">Price
          <input type="number" className="border p-2 rounded w-full" value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        </label>
        <label className="block">Advance
          <input type="number" className="border p-2 rounded w-full" value={form.advance}
            onChange={(e) => setForm({ ...form, advance: e.target.value })} />
        </label>
        <label className="block">Assign to staff (optional)
          <select className="border p-2 rounded w-full" value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
            <option value="">-- unassigned --</option>
            {staffList.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>

        <button className="bg-blue-600 text-white px-4 py-2 rounded" disabled={!latest}>
          Create Order
        </button>
      </form>
    </div>
  );
}