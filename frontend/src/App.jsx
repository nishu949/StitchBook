import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Layout from "./pages/Layout";
import Customers from "./pages/Customers";
import Measurements from "./pages/Measurements";
import NewOrder from "./pages/NewOrder";
import Orders from "./pages/Orders";
import Staff from "./pages/Staff";
import Track from "./pages/Track";
import OrderDetail from "./pages/OrderDetail";

const Protected = ({ children, roles }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/orders" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/track/:token" element={<Track />} />
        <Route path="/orders/:token" element={<OrderDetail />} />
        <Route path="/" element={<Protected><Layout /></Protected>}>
          <Route index element={<Navigate to="/orders" replace />} />
          <Route path="orders" element={<Orders />} />
          <Route path="customers" element={<Protected roles={["owner"]}><Customers /></Protected>} />
          <Route path="customers/:id/measurements" element={<Protected roles={["owner"]}><Measurements /></Protected>} />
          <Route path="orders/new" element={<Protected roles={["owner"]}><NewOrder /></Protected>} />
          <Route path="staff" element={<Protected roles={["owner"]}><Staff /></Protected>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
