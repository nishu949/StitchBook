import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

const STAGES = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];

export default function Track() {
  const { token } = useParams();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get(`/track/${token}`)
      .then(({ data }) => setOrder(data))
      .catch(() => setErr("Order not found"));
  }, [token]);

  if (err) return <div className="p-8 text-center text-red-600">{err}</div>;
  if (!order) return <div className="p-8 text-center">Loading...</div>;

  const activeIdx = STAGES.indexOf(order.stage);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
        <h1 className="text-xl font-bold">StitchBook Tracking</h1>
        <p className="text-gray-600 mb-4">{order.orderCode} • {order.garmentType}</p>
        <div className="space-y-2 mb-4">
          {STAGES.map((s, i) => (
            <div key={s} className={`p-2 rounded ${i <= activeIdx ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              {s}
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-600">Order date: {new Date(order.createdAt).toLocaleDateString()}</p>
        <p className="text-sm text-gray-600">Delivery: {new Date(order.deliveryDate).toLocaleDateString()}</p>
        <p className="text-sm text-gray-600">Last updated: {new Date(order.updatedAt).toLocaleString()}</p>
      </div>
    </div>
  );
}