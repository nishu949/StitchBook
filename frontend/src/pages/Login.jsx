import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "owner@demo.com", password: "Demo@123" });
  const [err, setErr] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!form.email.trim()) errors.email = "Please enter email.";
    if (!form.password) errors.password = "Please enter password.";
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    setFieldErrors({});
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      nav("/orders");
    } catch (e) {
      setErr(e.response?.data?.message || "Login failed");
    }
  };

  return (
    <div
      className="stitchbook-shell flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(246, 242, 234, 0.48), rgba(48, 41, 35, 0.28)), url('/images/login_background.png')",
      }}
    >
      <form noValidate onSubmit={submit} className="w-full max-w-md space-y-6 rounded-2xl border border-line bg-paper p-7 shadow-xl shadow-espresso/5 sm:p-9">
        <div className="space-y-3 text-center">
          <span className="inline-flex rounded-full border border-sage/40 bg-sage/10 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-sage">
            OWNER &amp; STAFF PORTAL
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-espresso sm:text-3xl">
              Welcome to StitchBook
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              Your workspace for tailoring and garment management.
            </p>
          </div>
          <p className="text-xs font-medium tracking-wide text-leather">
            Sign in to access your workspace.
          </p>
        </div>
        {err && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
        <input className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm transition placeholder:text-muted/70 focus:border-brass" value={form.email}
          onChange={(e) => { setForm({ ...form, email: e.target.value }); setFieldErrors({ ...fieldErrors, email: "" }); }} placeholder="Email" />
        {fieldErrors.email && <p className="text-sm text-red-700">{fieldErrors.email}</p>}
        <input className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm transition placeholder:text-muted/70 focus:border-brass" type="password" value={form.password}
          onChange={(e) => { setForm({ ...form, password: e.target.value }); setFieldErrors({ ...fieldErrors, password: "" }); }} placeholder="Password" />
        {fieldErrors.password && <p className="text-sm text-red-700">{fieldErrors.password}</p>}
        <button className="w-full rounded-lg bg-espresso px-4 py-3 text-sm font-semibold text-white transition hover:bg-coffee focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass">Log in</button>
      </form>
    </div>
  );
}