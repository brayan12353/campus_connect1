import { useEffect, useState } from "react";
import { Camera, Save, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PasswordField from "../components/PasswordField";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    avatarUrl: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        avatarUrl: user.avatarUrl || "",
        password: "",
      });
    }
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const changes = {
        name: form.name,
        email: form.email,
        avatarUrl: form.avatarUrl,
      };
      if (form.password) changes.password = form.password;
      await updateProfile(changes);
      setForm((current) => ({ ...current, password: "" }));
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const universityName =
    typeof user?.universityId === "object"
      ? user.universityId.name
      : "No university";

  return (
    <div className="profile-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
        </div>
      </div>

      {message && <div className="form-alert">{message}</div>}

      <div className="profile-layout">
        <aside className="panel profile-summary">
          <div className="profile-photo">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt={form.name || "Profile"} />
            ) : (
              <span>{form.name?.charAt(0)?.toUpperCase() || <UserRound size={34} />}</span>
            )}
            <div className="profile-photo-icon"><Camera size={16} /></div>
          </div>
          <h2>{form.name || "CampusConnect User"}</h2>
          <p>{user?.role?.replaceAll("_", " ")}</p>
          <div className="profile-summary-meta">
            <span>{universityName}</span>
            <span>{form.email}</span>
          </div>
        </aside>

        <form className="panel profile-form" onSubmit={submit}>
          <div className="profile-form-heading">
            <div>
              <span className="eyebrow">PERSONAL INFORMATION</span>
              <h2>Edit your details</h2>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Full name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <label className="span-2">
              Profile picture URL
              <input
                type="url"
                value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                placeholder="https://example.com/profile-photo.jpg"
              />
            </label>
            <PasswordField
              label="New password (optional)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Leave blank to keep your password"
              required={false}
            />
          </div>

          <div className="form-actions profile-actions">
            <button className="btn btn-primary" disabled={loading}>
              <Save size={16} />
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
