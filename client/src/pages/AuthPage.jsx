import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const authenticate = isRegister ? register : login;
      await authenticate({ email: form.email.trim(), password: form.password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow={isRegister ? "GET STARTED" : "WELCOME BACK"}
      title={isRegister ? "Create your account" : "Sign in to Taskflow"}
      description={
        isRegister
          ? "Start organizing your work with a little more clarity."
          : "Your tasks are ready when you are."
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <label className="field-label" htmlFor="email">Email address</label>
        <div className="input-wrap">
          <Mail size={18} aria-hidden="true" />
          <input
            autoComplete="email"
            id="email"
            name="email"
            onChange={updateField}
            placeholder="you@example.com"
            required
            type="email"
            value={form.email}
          />
        </div>

        <label className="field-label" htmlFor="password">Password</label>
        <div className="input-wrap">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            autoComplete={isRegister ? "new-password" : "current-password"}
            id="password"
            maxLength={128}
            minLength={isRegister ? 8 : undefined}
            name="password"
            onChange={updateField}
            placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
            required
            type={showPassword ? "text" : "password"}
            value={form.password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="password-toggle"
            onClick={() => setShowPassword((shown) => !shown)}
            type="button"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {isRegister && <span className="field-hint">Use 8–72 characters for your password.</span>}

        <button className="button button-primary auth-submit" disabled={loading} type="submit">
          {loading ? <LoaderCircle className="spin" size={18} /> : null}
          {loading ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          {!loading && <ArrowRight size={17} />}
        </button>
      </form>
      <p className="auth-switch">
        {isRegister ? "Already have an account?" : "New to Taskflow?"}{" "}
        <Link to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </AuthLayout>
  );
}
