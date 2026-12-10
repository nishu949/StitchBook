import { useEffect, useState } from "react";
import api from "../api";

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const loadStaff = async () => {
    try {
      const { data } = await api.get("/staff");
      setStaff(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load staff");
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const addStaff = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const errors = {};
    if (!form.name.trim()) errors.name = "Please enter staff name.";
    if (!form.email.trim()) errors.email = "Please enter email address.";
    if (!form.password) errors.password = "Please enter password.";
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    setFieldErrors({});

    try {
      await api.post("/staff", form);
      setForm({ name: "", email: "", password: "" });
      setMessage("Staff account created successfully");
      await loadStaff();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create staff account");
    }
  };

  return (
    <div
      className="stitchbook-shell box-border flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(246, 242, 234, 0.45), rgba(48, 41, 35, 0.30)), url('/images/staff_page.webp')",
      }}
    >
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight text-espresso">Staff Management</h2>

      {message && <p className="rounded-lg border border-sage/30 bg-sage-light px-3 py-2 text-sm font-medium text-sage">{message}</p>}
      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <form noValidate onSubmit={addStaff} className="space-y-4 rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-6">
        <h3 className="font-semibold text-espresso">Create Staff Account</h3>
        <input
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass"
          placeholder="Staff name"
          value={form.name}
          onChange={(e) => { setForm({ ...form, name: e.target.value }); setFieldErrors({ ...fieldErrors, name: "" }); }}
          required
        />
        {fieldErrors.name && <p className="text-sm text-red-700">{fieldErrors.name}</p>}
        <input
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass"
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={(e) => { setForm({ ...form, email: e.target.value }); setFieldErrors({ ...fieldErrors, email: "" }); }}
          required
        />
        {fieldErrors.email && <p className="text-sm text-red-700">{fieldErrors.email}</p>}
        <input
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-brass"
          type="password"
          placeholder="Password (minimum 6 characters)"
          minLength={6}
          value={form.password}
          onChange={(e) => { setForm({ ...form, password: e.target.value }); setFieldErrors({ ...fieldErrors, password: "" }); }}
          required
        />
        {fieldErrors.password && <p className="text-sm text-red-700">{fieldErrors.password}</p>}
        <button className="w-full rounded-lg bg-espresso px-5 py-3 text-sm font-semibold text-white transition hover:bg-coffee sm:w-auto">Create Staff</button>
      </form>

      <section className="overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
        <h3 className="border-b border-line px-4 py-3 font-semibold text-espresso sm:px-5">Existing Staff</h3>
        {staff.length === 0 ? (
          <p className="p-4 text-sm text-muted sm:px-5">No staff accounts found.</p>
        ) : (
          <ul className="divide-y divide-line">
            {staff.map((member) => (
              <li key={member._id} className="px-4 py-4 sm:px-5">
                <p className="font-semibold text-espresso">{member.name}</p>
                <p className="mt-1 text-sm text-muted">{member.email}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </div>
  );
}
