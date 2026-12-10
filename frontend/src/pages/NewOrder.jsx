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
  const [fieldErrors, setFieldErrors] = useState({});
  const currentDate = new Date();
  const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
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
    const errors = {};
    if (!customerId) errors.customerId = "Please select a customer.";
    if (!form.deliveryDate) errors.deliveryDate = "Please select a valid date.";
    else if (form.deliveryDate < today) errors.deliveryDate = "Past dates are not allowed.";
    if (form.price === "") errors.price = "Please enter the price.";
    else if (form.price.startsWith("-") || Number(form.price) < 0) errors.price = "Price cannot be negative.";
    else if (!/^\d+(?:\.\d+)?$/.test(form.price) || !Number.isFinite(Number(form.price))) errors.price = "Please enter a valid price.";
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    try {
      await api.post("/orders", { customerId,measurementSetId: latest?._id, garmentType: garment, ...form });
      nav("/orders");
    } catch (e) {
      setErr(e.response?.data?.message || "Failed");
    }
  };

  return (
     <div
      className="stitchbook-shell box-border flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(246, 242, 234, 0.45), rgba(48, 41, 35, 0.30)), url('/images/neworder.png')",
      }}
    >
    <div className="w-[60%] min-w-0 space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight text-espresso">New Order</h2>
      {err && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <form noValidate onSubmit={submit} className="space-y-5 rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-6">
        <label className="block space-y-2 text-sm font-medium text-coffee">Customer
          <select className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={customerId}
            onChange={(e) => { setCustomerId(e.target.value); setFieldErrors({ ...fieldErrors, customerId: "" }); }} required>
            <option value="">-- select --</option>
            {customers.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>)}
          </select>
        </label>
        {fieldErrors.customerId && <p className="text-sm text-red-700">{fieldErrors.customerId}</p>}

        <label className="block space-y-2 text-sm font-medium text-coffee">Garment
          <select className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={garment} onChange={(e) => setGarment(e.target.value)}>
            {["Blouse", "Kurta", "Shirt"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>

        <div className="rounded-xl border border-sand bg-ivory p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Auto-filled latest measurements:</p>
          <p className="mt-2 break-words font-mono text-sm text-coffee">{latest ? JSON.stringify(latest.values) : "No measurements found — add first"}</p>
        </div>

        <label className="block space-y-2 text-sm font-medium text-coffee">Delivery Date
          <input type="date" min={today} className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={form.deliveryDate}
            onChange={(e) => { setForm({ ...form, deliveryDate: e.target.value }); setFieldErrors({ ...fieldErrors, deliveryDate: e.target.value && e.target.value < today ? "Past dates are not allowed." : "" }); }} required />
          {fieldErrors.deliveryDate && <p className="text-sm text-red-700">{fieldErrors.deliveryDate}</p>}
        </label>
        <label className="block space-y-2 text-sm font-medium text-coffee">Price
          <input type="text" inputMode="decimal" className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={form.price}
            onChange={(e) => {
              const value = e.target.value;
              if (/^-?\d*\.?\d*$/.test(value)) {
                setForm({ ...form, price: value });
                setFieldErrors({ ...fieldErrors, price: value.startsWith("-") ? "Price cannot be negative." : "" });
              }
            }} required />
          {fieldErrors.price && <p className="text-sm text-red-700">{fieldErrors.price}</p>}
        </label>
        <label className="block space-y-2 text-sm font-medium text-coffee">Advance
          <input type="number" className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={form.advance}
            onChange={(e) => setForm({ ...form, advance: e.target.value })} />
        </label>
        <label className="block space-y-2 text-sm font-medium text-coffee">Assign to staff (optional)
          <select className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm focus:border-brass" value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
            <option value="">-- unassigned --</option>
            {staffList.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>

        <button className="w-full rounded-lg bg-espresso px-5 py-3 text-sm font-semibold text-white transition hover:bg-coffee disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto" disabled={!latest}>
          Create Order
        </button>
      </form>
    </div>
    </div>
  );
}