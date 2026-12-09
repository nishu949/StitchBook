import { useEffect, useState } from "react";
import api from "../api";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const role = localStorage.getItem("role");

  const load = async () => {
    const { data } = await api.get("/orders");
    setOrders(data);
  };
  useEffect(() => { load(); }, []);

  const advance = async (id) => {
    await api.patch(`/orders/${id}/stage`);
    load();
  };

  // Generate PDF slip + QR in the browser
  const downloadSlip = async (order) => {
    // 1. Get the base URL from the environment variable
  
    const baseUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
    
    // 2. Append the dynamic tracking token
    const trackUrl = `${baseUrl}/track/${order.trackingToken}`;

    // 3. Generate QR as data URL
    const qrDataUrl = await QRCode.toDataURL(trackUrl, { width: 200 });

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("StitchBook — Order Slip", 20, 25);
    doc.setFontSize(12);
    doc.text(`Order: ${order.orderCode}`, 20, 45);
    doc.text(`Customer: ${order.customerId?.name || "N/A"}`, 20, 55);
    doc.text(`Garment: ${order.garmentType}`, 20, 65);
    doc.text(`Stage: ${order.stage}`, 20, 75);
    doc.text(`Delivery: ${new Date(order.deliveryDate).toLocaleDateString()}`, 20, 85);
    doc.text(`Price: ₹${order.price}  Advance: ₹${order.advance}`, 20, 95);

    // Measurements snapshot (from the referenced set)
    doc.text("Measurements:", 20, 110);
    let y = 120;
    const vals = order.measurementSetId?.values || {};
    Object.entries(vals).forEach(([k, v]) => {
      doc.text(`${k}: ${v} in`, 25, y);
      y += 8;
    });

    // 4. Add the QR code to the PDF
    doc.addImage(qrDataUrl, "PNG", 140, 40, 50, 50);
    doc.setFontSize(9);
    doc.text("Scan to track", 145, 95);

    doc.save(`${order.orderCode}.pdf`);
  };

  return (
     <div
      className="stitchbook-shell box-border flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(246, 242, 234, 0.45), rgba(48, 41, 35, 0.30)), url('/images/orders.webp')",
      }}
    >
    <div className="w-[80%] min-w-0 space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight text-espresso">Orders {role === "staff" && "(assigned to you)"}</h2>
      {orders.map((o) => (
        <div key={o._id} className="flex flex-col gap-4 rounded-xl border border-line bg-paper p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-semibold text-espresso">{o.orderCode} — {o.customerId?.name}</p>
            <p className="text-sm text-muted">{o.garmentType} • Delivery {new Date(o.deliveryDate).toLocaleDateString()} • ₹{o.price}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              o.stage === "Delivered" ? "bg-sage-light text-sage" :
              o.stage === "Ready" ? "bg-sand text-coffee" :
              o.stage === "Stitching" ? "bg-amber-100 text-amber-800" : "bg-ivory text-muted"
            }`}>{o.stage}</span>
            
            {o.stage !== "Delivered" && (
              <button onClick={() => advance(o._id)} className="rounded-lg bg-espresso px-3 py-2 text-sm font-medium text-white transition hover:bg-coffee">Next Stage</button>
            )}

            {/* View Button - Opens the public tracking page in a new tab */}
            <a 
              href={`/track/${o.trackingToken}`} 
              target="_blank" 
              rel="noreferrer"
              className="rounded-lg border border-sage/30 bg-sage-light px-3 py-2 text-center text-sm font-medium text-sage transition hover:bg-sage hover:text-white"
            >
              View
            </a>

            <button onClick={() => downloadSlip(o)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-coffee transition hover:border-brass hover:bg-ivory">PDF Slip</button>
          </div>
        </div>
      ))}
    </div>
    </div>
  );
}