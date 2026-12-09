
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

  if (err) return <div className="min-h-screen flex items-center justify-center bg-[#f8f5ef] p-6 text-center font-semibold text-[#9b4940]">{err}</div>;
  if (!order) return <div className="min-h-screen flex items-center justify-center bg-[#f8f5ef] p-6 text-center text-[#88796b]">Loading order details...</div>;

  const activeIdx = STAGES.indexOf(order.stage);
  const measurements = order.measurementSetId?.values || {};

  return (
    <div className="min-h-screen bg-[#f8f5ef] px-4 py-8 sm:py-12 flex justify-center items-start">
      <div className="bg-[#fffdf9] max-w-xl w-full rounded-2xl border border-[#e8dfd2] shadow-xl shadow-[#4a3525]/10 overflow-hidden">

        {/* Header */}
        <div className="bg-[#3e3026] text-[#f8f5ef] px-6 py-8 sm:px-8 text-center">
          <p className="text-[10px] font-semibold tracking-[0.3em] text-[#d4b77e] mb-3">
            OWNER & STAFF WORKSPACE
          </p>
          <h1 className="text-3xl font-semibold tracking-wide">
            StitchBook
          </h1>
          <div className="w-12 h-px bg-[#c5a46d] mx-auto my-3" />
          <p className="text-sm text-[#e2d6c7] tracking-wide">
            Order Tracking & Details
          </p>
        </div>

        {/* Order Info */}
        <div className="p-5 sm:p-8 space-y-6">

          {/* Order Code */}
          <div className="rounded-xl border border-[#e8dfd2] bg-[#f8f5ef] p-4 sm:p-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#88796b]">
              Order Code
            </span>
            <p className="mt-2 font-mono text-2xl font-bold tracking-wide text-[#49372a] break-all">
              {order.orderCode}
            </p>
          </div>

          {/* Order Details */}
          <div className="space-y-0">
            <div className="flex justify-between items-center gap-4 border-b border-[#eae2d8] py-4">
              <span className="text-sm text-[#88796b]">Garment</span>
              <span className="text-sm font-semibold text-[#49372a] text-right">
                {order.garmentType}
              </span>
            </div>

            <div className="flex justify-between items-center gap-4 border-b border-[#eae2d8] py-4">
              <span className="text-sm text-[#88796b]">Delivery Date</span>
              <span className="text-sm font-semibold text-[#9a7544] text-right">
                {new Date(order.deliveryDate).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Measurements */}
          <div className="rounded-xl border border-[#e8dfd2] bg-[#f5f0e7] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-semibold text-[#49372a]">
                Measurements
              </h3>
              <span className="rounded-full bg-[#e9dfce] px-3 py-1 text-[10px] font-semibold tracking-wide text-[#806344]">
                INCHES
              </span>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {Object.entries(measurements).length > 0 ? (
                Object.entries(measurements).map(([key, val]) => (
                  <li key={key} className="flex justify-between items-center gap-3 border-b border-[#e4dacb] pb-2">
                    <span className="capitalize text-[#88796b]">{key}:</span>
                    <span className="font-mono font-semibold text-[#49372a]">{val}</span>
                  </li>
                ))
              ) : (
                <li className="text-[#a3988a] italic">No measurements recorded</li>
              )}
            </ul>
          </div>

          {/* Tracking Timeline */}
          <div className="pt-1">
            <div className="mb-4">
              <h3 className="font-semibold text-[#49372a]">
                Order Status
              </h3>
              <p className="text-xs text-[#988a7c] mt-1">
                Follow the progress of your garment.
              </p>
            </div>

            <div className="space-y-3">
              {STAGES.map((stage, i) => (
                <div
                  key={stage}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    i <= activeIdx
                      ? "border-[#cbd5c0] bg-[#edf1e8] text-[#53674c] font-medium"
                      : "border-[#e9e1d6] bg-[#f8f5ef] text-[#a3988a]"
                  }`}
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                    i <= activeIdx
                      ? "bg-[#718568] text-white"
                      : "border border-[#d8cdbd] text-[#a3988a]"
                  }`}>
                    {i <= activeIdx ? "✓" : "○"}
                  </span>
                  <span className="text-sm">{stage}</span>
                  {i === activeIdx && (
                    <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-[#718568]">
                      Current
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#e8dfd2] bg-[#f5f0e7] px-5 py-5 sm:px-8 text-center">
          <p className="text-xs text-[#796c5f]">
            Last updated: {new Date(order.updatedAt).toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-[#988a7c]">
            Need help? Contact the shop directly.
          </p>
          <p className="mt-4 text-[10px] font-semibold tracking-[0.18em] text-[#a18459]">
            STITCHBOOK
          </p>
        </div>
      </div>
    </div>
  );
}
