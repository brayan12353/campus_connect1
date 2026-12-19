import { useEffect, useState } from "react";
import { Eye, EyeOff, GraduationCap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { universityService } from "../services/resourceServices";

const roleDestination = {
  STUDENT: "/student/dashboard",
  EVENT_ORGANIZER: "/organizer/dashboard",
  UNIVERSITY_ADMIN: "/university-admin/dashboard",
  PLATFORM_ADMIN: "/platform-admin/dashboard",
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form);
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
      <p className="auth-subtitle">Continue managing your campus events.</p>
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
        <label>
          Password
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              placeholder="Enter your password"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <button className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="auth-footer">
        New student? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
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
      .then((response) => setUniversities(response.data.data || []))
      .catch(() => setError("Unable to load universities."));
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
        <label>Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <label>Confirm password
          <input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
        </label>
        <label className="span-2">University
          <select value={form.universityId} onChange={(e) => setForm({ ...form, universityId: e.target.value })} required>
            <option value="">Select your university</option>
            {universities.filter((u) => u.isActive).map((university) => (
              <option key={university._id} value={university._id}>
                {university.name} ({university.acronym})
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn-primary span-2" disabled={loading}>
          {loading ? "Creating account..." : "Create student account"}
        </button>
      </form>
      <p className="auth-footer">Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
}
