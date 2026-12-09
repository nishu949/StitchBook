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
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Orders {role === "staff" && "(assigned to you)"}</h2>
      {orders.map((o) => (
        <div key={o._id} className="bg-white p-3 rounded shadow flex flex-wrap justify-between items-center gap-2">
          <div>
            <p className="font-semibold">{o.orderCode} — {o.customerId?.name}</p>
            <p className="text-sm text-gray-600">{o.garmentType} • Delivery {new Date(o.deliveryDate).toLocaleDateString()} • ₹{o.price}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 text-xs rounded ${
              o.stage === "Delivered" ? "bg-green-200" :
              o.stage === "Ready" ? "bg-blue-200" :
              o.stage === "Stitching" ? "bg-yellow-200" : "bg-gray-200"
            }`}>{o.stage}</span>
            
            {o.stage !== "Delivered" && (
              <button onClick={() => advance(o._id)} className="bg-gray-800 text-white px-3 py-1 rounded text-sm">Next Stage</button>
            )}

            {/* View Button - Opens the public tracking page in a new tab */}
            <a 
              href={`/track/${o.trackingToken}`} 
              target="_blank" 
              rel="noreferrer"
              className="bg-green-600 text-white px-3 py-1 rounded text-sm text-center"
            >
              View
            </a>

            <button onClick={() => downloadSlip(o)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">PDF Slip</button>
          </div>
        </div>
      ))}
    </div>
  );
}