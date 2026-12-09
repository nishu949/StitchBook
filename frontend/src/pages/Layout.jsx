import { Outlet, Link, useNavigate } from "react-router-dom";

export default function Layout() {
  const nav = useNavigate();
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    nav("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-700 text-white p-3 flex flex-wrap gap-4 items-center">
        <strong>StitchBook</strong>
        <Link to="/orders">Orders</Link>
        {role === "owner" && <Link to="/customers">Customers</Link>}
        {role === "owner" && <Link to="/orders/new">New Order</Link>}
        {role === "owner" && <Link to="/staff">Staff Management</Link>}
        <span className="ml-auto text-sm opacity-80">{role}</span>
        <button onClick={logout} className="bg-white text-blue-700 px-2 rounded">Logout</button>
      </nav>
      <main className="p-4 max-w-4xl mx-auto"><Outlet /></main>
    </div>
  );
}
