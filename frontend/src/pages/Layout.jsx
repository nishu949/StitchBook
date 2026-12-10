import { Outlet, NavLink, useNavigate } from "react-router-dom";
import api from "../api";

export default function Layout() {
  const nav = useNavigate();
  const role = localStorage.getItem("role");

  const logout = async () => {
    if (role === "owner") {
      try {
        await api.post("/auth/logout");
      } catch {
        // Local logout still proceeds if the API is unavailable.
      }
    }
    localStorage.clear();
    nav("/login");
  };

  return (
    <div className="stitchbook-shell min-h-screen">
      <nav className="flex flex-wrap items-center gap-2 border-b border-line bg-paper/95 px-4 py-3 shadow-sm sm:gap-3 sm:px-6">
        <strong className="mr-3 text-xl font-semibold tracking-tight text-espresso">StitchBook</strong>
        <NavLink to="/orders" className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-sage-light text-sage" : "text-coffee hover:bg-ivory"}`}>Orders</NavLink>
        {role === "owner" && <NavLink to="/customers" className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-sage-light text-sage" : "text-coffee hover:bg-ivory"}`}>Customers</NavLink>}
        {role === "owner" && <NavLink to="/orders/new" className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-sage-light text-sage" : "text-coffee hover:bg-ivory"}`}>New Order</NavLink>}
        {role === "owner" && <NavLink to="/staff" className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-sage-light text-sage" : "text-coffee hover:bg-ivory"}`}>Staff Management</NavLink>}
        <span className="ml-auto text-xs font-semibold uppercase tracking-wider text-muted">{role}</span>
        <button onClick={logout} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-coffee transition hover:border-brass hover:bg-ivory">Logout</button>
      </nav>
      <main className="w-full max-w-none p-2"><Outlet /></main>
    </div>
  );
}
