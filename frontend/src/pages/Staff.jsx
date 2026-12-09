import { useEffect, useState } from "react";
import api from "../api";

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Staff Management</h2>

      {message && <p className="text-green-700">{message}</p>}
      {error && <p className="text-red-600">{error}</p>}

      <form onSubmit={addStaff} className="bg-white p-4 rounded shadow space-y-3">
        <h3 className="font-semibold">Create Staff Account</h3>
        <input
          className="border p-2 rounded w-full"
          placeholder="Staff name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className="border p-2 rounded w-full"
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          className="border p-2 rounded w-full"
          type="password"
          placeholder="Password (minimum 6 characters)"
          minLength={6}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Create Staff</button>
      </form>

      <section className="bg-white rounded shadow">
        <h3 className="font-semibold p-3 border-b">Existing Staff</h3>
        {staff.length === 0 ? (
          <p className="p-3 text-gray-600">No staff accounts found.</p>
        ) : (
          <ul className="divide-y">
            {staff.map((member) => (
              <li key={member._id} className="p-3">
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-gray-600">{member.email}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
