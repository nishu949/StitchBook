import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Layout from "./pages/Layout";
import Customers from "./pages/Customers";
import Measurements from "./pages/Measurements";
import NewOrder from "./pages/NewOrder";
import Orders from "./pages/Orders";
import Track from "./pages/Track";
import OrderDetail from "./pages/OrderDetail";
import Staff from "./pages/Staff";
const Protected = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes >
        <Route path="/login" element={<Login />} />
        <Route path="/track/:token" element={<Track />} />
       <Route path="/orders/:token" element={<OrderDetail />} />
        <Route path="/" element={<Protected><Layout /></Protected>}>
          <Route index element={<Navigate to="/orders" />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:id/measurements" element={<Measurements />} />
          <Route path="orders/new" element={<NewOrder />} />
          <Route path="orders" element={<Orders />} />
          <Route path="staff" element={<Staff />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}