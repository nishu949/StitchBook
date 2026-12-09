import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios"; // Use standard axios to avoid sending the auth token

const STAGES = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];

export default function OrderDetail() {
  const { token } = useParams();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    // Use public API URL directly
    const apiUrl = import.meta.env.VITE_API_URL;
    axios.get(`${apiUrl}/api/track/${token}`)
      .then(({ data }) => setOrder(data))
      .catch(() => setErr("Order not found or invalid link."));
  }, [token]);

  if (err) return <div className="p-8 text-center text-red-600 font-bold">{err}</div>;
  if (!order) return <div className="p-8 text-center text-gray-500">Loading order details...</div>;

  const activeIdx = STAGES.indexOf(order.stage);
  const measurements = order.measurementSetId?.values || {};

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex justify-center items-start">
      <div className="bg-white max-w-md w-full rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-700 text-white p-6 text-center">
          <h1 className="text-2xl font-bold">StitchBook</h1>
          <p className="text-blue-200 text-sm mt-1">Order Tracking & Details</p>
        </div>

        {/* Order Info */}
        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-gray-500 text-sm">Order Code</span>
            <span className="font-bold font-mono text-lg">{order.orderCode}</span>
          </div>
          
          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-gray-500 text-sm">Garment</span>
            <span className="font-semibold">{order.garmentType}</span>
          </div>

          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-gray-500 text-sm">Delivery Date</span>
            <span className="font-semibold text-red-600">
              {new Date(order.deliveryDate).toLocaleDateString()}
            </span>
          </div>

          {/* Measurements (Same as PDF) */}
          <div className="bg-gray-50 rounded p-4 mt-4">
            <h3 className="font-bold text-gray-700 text-sm mb-2">Measurements (inches)</h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(measurements).length > 0 ? (
                Object.entries(measurements).map(([key, val]) => (
                  <li key={key} className="flex justify-between border-b border-gray-200 pb-1">
                    <span className="capitalize text-gray-600">{key}:</span>
                    <span className="font-mono font-semibold">{val}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-400 italic">No measurements recorded</li>
              )}
            </ul>
          </div>

          {/* Tracking Timeline */}
          <div className="mt-6">
            <h3 className="font-bold text-gray-700 mb-3">Order Status</h3>
            <div className="space-y-2">
              {STAGES.map((stage, i) => (
                <div key={stage} className={`flex items-center p-2 rounded ${i <= activeIdx ? "bg-green-100 text-green-800 font-medium" : "bg-gray-100 text-gray-400"}`}>
                  <span className="mr-2">{i <= activeIdx ? "✅" : "⏳"}</span>
                  {stage}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 text-center text-xs text-gray-500">
          <p>Last updated: {new Date(order.updatedAt).toLocaleString()}</p>
          <p className="mt-1">Need help? Contact the shop directly.</p>
        </div>
      </div>
    </div>
  );
}