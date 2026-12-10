import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

const FIELDS = {
  Blouse: ["chest", "waist", "shoulder", "sleeve"],
  Kurta: ["chest", "length", "sleeve", "collar"],
  Shirt: ["chest", "length", "sleeve", "collar"],
};

export default function Measurements() {
  const { id } = useParams();
  const [garment, setGarment] = useState("Blouse");
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [values, setValues] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const load = async () => {
    const { data: latestSet } = await api.get(`/customers/${id}/measurements?garment=${garment}&latest=true`);
    const { data: all } = await api.get(`/customers/${id}/measurements?garment=${garment}`);
    setLatest(latestSet);
    setHistory(all);
    // Prefill form with latest values so user can tweak
    setValues(latestSet?.values || {});
  };
  useEffect(() => { load(); }, [garment]);

  const save = async (e) => {
    e.preventDefault();
    setMsg("");
    const errors = {};
    FIELDS[garment].forEach((field) => {
      if (values[field] === undefined || values[field] === "") errors[field] = `Please enter ${field}.`;
      else if (Number(values[field]) < 0) errors[field] = "Measurement cannot be negative.";
    });
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setError("Please correct the measurement fields.");
      return;
    }
    setFieldErrors({});
    setError("");
    try {
      await api.post(`/customers/${id}/measurements`, { garmentType: garment, values });
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Unable to save measurements.");
      return;
    }
    setMsg("New measurement set saved!");
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight text-espresso">Measurements</h2>
      <select className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:capitalize placeholder:text-muted/70 focus:border-brass" value={garment} onChange={(e) => setGarment(e.target.value)}>
        {Object.keys(FIELDS).map((g) => <option key={g}>{g}</option>)}
      </select>

      {latest && (
        <div className="rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Latest set ({new Date(latest.createdAt).toLocaleString()})</p>
          <p className="mt-2 break-words font-mono text-sm text-coffee">{JSON.stringify(latest.values)}</p>
        </div>
      )}

      <form noValidate onSubmit={save} className="space-y-4 rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-5">
        <p className="font-semibold text-espresso">Save new {garment} set (inches)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FIELDS[garment].map((f) => (
            <div key={f}>
              <input className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm placeholder:capitalize placeholder:text-muted/70 focus:border-brass" placeholder={f} type="number" min="0" step="0.1" required
                value={values[f] ?? ""} onChange={(e) => { setValues({ ...values, [f]: e.target.value }); setFieldErrors({ ...fieldErrors, [f]: e.target.value !== "" && Number(e.target.value) < 0 ? "Measurement cannot be negative." : "" }); }} />
              {fieldErrors[f] && <p className="text-sm text-red-700">{fieldErrors[f]}</p>}
            </div>
          ))}
        </div>
        <button className="rounded-lg bg-espresso px-5 py-3 text-sm font-semibold text-white transition hover:bg-coffee">Save New Set</button>
        {error && <p className="text-sm text-red-700">{error}</p>}
        {msg && <p className="text-sm font-medium text-sage">{msg}</p>}
      </form>

      <div className="rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-5">
        <p className="mb-3 font-semibold text-espresso">History ({history.length} sets)</p>
        <ul className="space-y-2 text-sm text-coffee">
          {history.map((h) => (
            <li key={h._id} className="border-b border-line py-2 last:border-0">
              {new Date(h.createdAt).toLocaleString()} — {JSON.stringify(h.values)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}