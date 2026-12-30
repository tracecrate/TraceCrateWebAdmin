import artwork from "../assets/login.webp";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/Button";
import Field from "../components/Field";

export default function Login() {
  const { loggedIn, login } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (loggedIn) return <Navigate to="/dashboard" replace />;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(values);
    } catch (x) {
      setError(x.message);
      setBusy(false);
    }
  };
  return (
    <div className="login">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="text-2xl font-bold">Admin Login</h1>
        <p>Welcome back. Sign in to your workspace.</p>
        {["email", "password"].map((n) => (
          <Field
            key={n}
            label={n === "email" ? "Email" : "Password"}
            type={n}
            required
            value={values[n]}
            onChange={(v) => setValues({ ...values, [n]: v })}
          />
        ))}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          Sign in
        </Button>
      </form>
      <img src={artwork} alt="Trace Crate" />
    </div>
  );
}
