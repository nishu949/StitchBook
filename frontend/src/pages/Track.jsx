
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

  if (err) return <div className="min-h-screen flex items-center justify-center bg-[#f8f5ef] p-6 text-center text-[#a34d43] font-medium">{err}</div>;
  if (!order) return <div className="min-h-screen flex items-center justify-center bg-[#f8f5ef] p-6 text-center text-[#806b59] font-medium">Loading...</div>;

  const activeIdx = STAGES.indexOf(order.stage);

  return (
    <div className="min-h-screen bg-[#f8f5ef] px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-xl mx-auto overflow-hidden rounded-2xl border border-[#e8dfd2] bg-[#fffdf9] shadow-[0_12px_40px_rgba(70,48,30,0.09)]">
        
        <div className="h-1.5 w-full bg-[#b58a54]"></div>

        <div className="p-6 sm:p-9">
          <div className="mb-7 border-b border-[#e9e0d4] pb-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a47b4e]">
              Order Updates
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#3e2b20] sm:text-3xl">
              StitchBook Tracking
            </h1>

            <p className="mt-3 break-words text-sm leading-relaxed text-[#806d5d] sm:text-base">
              <span className="font-semibold text-[#5c4030]">{order.orderCode}</span>
              <span className="mx-2 text-[#c4a77e]">•</span>
              {order.garmentType}
            </p>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5c4030]">
                Order Progress
              </h2>
              <span className="text-xs text-[#a18468]">
                {order.stage}
              </span>
            </div>

            <div className="space-y-3">
              {STAGES.map((s, i) => (
                <div
                  key={s}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition-colors sm:p-4 ${
                    i <= activeIdx
                      ? "border-[#cbd8c4] bg-[#e8eee4] text-[#405b3d]"
                      : "border-[#e9e1d6] bg-[#f5f1e9] text-[#958575]"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      i <= activeIdx
                        ? "bg-[#78916f] text-white"
                        : "border border-[#d8cbbb] bg-[#ebe4d9] text-[#958575]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 break-words">{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#e8dfd2] bg-[#faf7f1] p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#5c4030]">
              Order Information
            </h2>

            <div className="space-y-3">
              <p className="flex flex-col gap-1 border-b border-[#e9e0d4] pb-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#8a7766]">Order date</span>
                <span className="font-medium text-[#493629]">{new Date(order.createdAt).toLocaleDateString()}</span>
              </p>

              <p className="flex flex-col gap-1 border-b border-[#e9e0d4] pb-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#8a7766]">Expected delivery</span>
                <span className="font-medium text-[#493629]">{new Date(order.deliveryDate).toLocaleDateString()}</span>
              </p>

              <p className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#8a7766]">Last updated</span>
                <span className="font-medium text-[#493629]">{new Date(order.updatedAt).toLocaleString()}</span>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs tracking-wide text-[#a18d79]">
            Crafted with care. Stitched with precision.
          </p>
        </div>
      </div>
    </div>
  );
}
