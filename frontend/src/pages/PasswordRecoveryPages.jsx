import { useState } from "react";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import PasswordField from "../components/PasswordField";
import {
  acceptInvitationRequest,
  forgotPasswordRequest,
  resetPasswordRequest,
} from "../services/authService";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await forgotPasswordRequest(email);
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to process your request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <span className="eyebrow">PASSWORD RECOVERY</span>
      <h2>Forgot your password?</h2>
      <p className="auth-subtitle">
        Enter your account email. We will send reset instructions only when an eligible account exists.
      </p>
      {message && (
        <div className="recovery-success">
          <CheckCircle2 size={20} />
          <p>{message}</p>
        </div>
      )}
      {error && <div className="form-alert">{error}</div>}
      <form className="form-stack" onSubmit={submit}>
        <label>
          Email address
          <div className="input-with-icon">
            <Mail size={17} />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </label>
        <button className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? "Sending..." : "Send recovery instructions"}
        </button>
      </form>
      <p className="auth-footer"><Link to="/login">← Back to login</Link></p>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!token) {
      setError("This reset link is missing its token.");
      return;
    }
    setLoading(true);
    try {
      const response = await resetPasswordRequest({ token, password });
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <span className="eyebrow">SECURE PASSWORD RESET</span>
      <h2>Choose a new password</h2>
      <p className="auth-subtitle">
        Use at least 8 characters with uppercase, lowercase, and a number.
      </p>
      {message && (
        <div className="recovery-success">
          <ShieldCheck size={20} />
          <p>{message}</p>
        </div>
      )}
      {error && <div className="form-alert">{error}</div>}
      <form className="form-stack" onSubmit={submit}>
        <PasswordField
          label="New password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <PasswordField
          label="Confirm new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          placeholder="Re-enter your new password"
        />
        <button className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? "Resetting..." : "Reset password"}
        </button>
      </form>
      <p className="auth-footer"><Link to="/login">Back to login</Link></p>
    </div>
  );
}

export function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!token) {
      setError("This invitation link is missing its token.");
      return;
    }
    setLoading(true);
    try {
      const response = await acceptInvitationRequest({ token, password });
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to activate account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <span className="eyebrow">ACCOUNT ACTIVATION</span>
      <h2>Set up your CampusConnect account</h2>
      <p className="auth-subtitle">
        Create a secure password for the administrator account invited to your university.
      </p>
      {message && (
        <div className="recovery-success">
          <ShieldCheck size={20} />
          <p>{message}</p>
          <Link className="btn btn-primary" to="/login">Go to login</Link>
        </div>
      )}
      {error && <div className="form-alert">{error}</div>}
      {!message && (
        <form className="form-stack" onSubmit={submit}>
          <PasswordField
            label="Create password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <PasswordField
            label="Confirm password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            placeholder="Re-enter your password"
          />
          <button className="btn btn-primary btn-wide" disabled={loading}>
            {loading ? "Activating..." : "Activate account"}
          </button>
        </form>
      )}
    </div>
  );
}
