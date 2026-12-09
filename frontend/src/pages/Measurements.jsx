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
    await api.post(`/customers/${id}/measurements`, { garmentType: garment, values });
    setMsg("New measurement set saved!");
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Measurements</h2>
      <select className="border p-2 rounded" value={garment} onChange={(e) => setGarment(e.target.value)}>
        {Object.keys(FIELDS).map((g) => <option key={g}>{g}</option>)}
      </select>

      {latest && (
        <div className="bg-white p-3 rounded shadow">
          <p className="text-sm text-gray-500">Latest set ({new Date(latest.createdAt).toLocaleString()})</p>
          <p className="font-mono text-sm">{JSON.stringify(latest.values)}</p>
        </div>
      )}

      <form onSubmit={save} className="bg-white p-3 rounded shadow space-y-2">
        <p className="font-semibold">Save new {garment} set (inches)</p>
        <div className="grid grid-cols-2 gap-2">
          {FIELDS[garment].map((f) => (
            <input key={f} className="border p-2 rounded" placeholder={f} type="number" step="0.1"
              value={values[f] ?? ""} onChange={(e) => setValues({ ...values, [f]: Number(e.target.value) })} />
          ))}
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Save New Set</button>
        {msg && <p className="text-green-600 text-sm">{msg}</p>}
      </form>

      <div className="bg-white p-3 rounded shadow">
        <p className="font-semibold mb-2">History ({history.length} sets)</p>
        <ul className="text-sm space-y-1">
          {history.map((h) => (
            <li key={h._id} className="border-b pb-1">
              {new Date(h.createdAt).toLocaleString()} — {JSON.stringify(h.values)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}