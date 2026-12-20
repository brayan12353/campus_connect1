import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { universityService } from "../services/resourceServices";
import PasswordField from "../components/PasswordField";

const roleDestination = {
  STUDENT: "/student",
  EVENT_ORGANIZER: "/organizer",
  UNIVERSITY_ADMIN: "/university-admin",
  PLATFORM_ADMIN: "/platform-admin",
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form, remember);
      navigate(roleDestination[user.role] || "/events");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-mobile-brand"><GraduationCap size={22} /> CampusConnect</div>
      <span className="eyebrow">WELCOME BACK</span>
      <h2>Sign in to your account</h2>
      <p className="auth-subtitle">
        All CampusConnect accounts use this login, including students,
        event organizers, university administrators, and platform administrators.
      </p>
      {error && <div className="form-alert">{error}</div>}
      <form onSubmit={submit} className="form-stack">
        <label>
          Email address
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            placeholder="student@example.com"
          />
        </label>
        <PasswordField
          label="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
          autoComplete="current-password"
        />
        <div className="auth-options">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="auth-footer">
        New student? <Link to="/register">Create an account</Link>
      </p>
      <p className="auth-footer auth-admin-entry">
        Administrator or university staff? Use this same login.
      </p>
      <p className="auth-footer">
        <Link to="/">← Back to homepage</Link>
      </p>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [universitiesLoading, setUniversitiesLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    universityId: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    universityService.list()
      .then((response) =>
        setUniversities((response.data.data || []).filter((university) => university.isActive))
      )
      .catch(() => setError("Unable to load universities."))
      .finally(() => setUniversitiesLoading(false));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        universityId: form.universityId,
      });
      navigate("/login");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card auth-card-wide">
      <span className="eyebrow">STUDENT REGISTRATION</span>
      <h2>Create your account</h2>
      <p className="auth-subtitle">Join your university event community.</p>
      {error && <div className="form-alert">{error}</div>}
      <form onSubmit={submit} className="form-grid">
        <label className="span-2">Full name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label className="span-2">Email address
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <PasswordField
          label="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <PasswordField
          label="Confirm password"
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          required
          placeholder="Re-enter your password"
        />
        <label className="span-2">University
          <select
            value={form.universityId}
            onChange={(e) => setForm({ ...form, universityId: e.target.value })}
            required
            disabled={universitiesLoading}
          >
            <option value="">
              {universitiesLoading
                ? "Loading active universities..."
                : universities.length === 0
                  ? "No active universities available"
                  : "Select your university"}
            </option>
            {universities.filter((u) => u.isActive).map((university) => (
              <option key={university._id} value={university._id}>
                {university.name} ({university.acronym})
              </option>
            ))}
          </select>
        </label>
        <p className="span-2 affiliation-note">
          Selecting a university associates your account with that university.
          This does not independently verify institutional enrollment.
        </p>
        <button className="btn btn-primary span-2" disabled={loading}>
          {loading ? "Creating account..." : "Create student account"}
        </button>
      </form>
      <p className="auth-footer">Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
}
