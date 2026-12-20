import { useEffect, useState } from "react";
import { Building2, MailPlus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { universityService, userService } from "../services/resourceServices";
import { EmptyState, Loading, StatusBadge } from "../components/common";

export default function PlatformUniversitiesPage() {
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [adminModal, setAdminModal] = useState(null);
  const [adminForm, setAdminForm] = useState({ name: "", email: "" });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [form, setForm] = useState({
    name: "", acronym: "", email: "", address: "", logo: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const response = await universityService.list();
      setUniversities(response.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (event) => {
    event.preventDefault();
    try {
      if (editing) {
        await universityService.update(editing._id, form);
        setMessage("University updated.");
      } else {
        const response = await universityService.create(form);
        const status = response.data.emailStatus;
        setEmailStatus(status || null);
        if (status?.status === "SMTP_ACCEPTED") {
          setMessage(`University created. SMTP accepted the notification for ${status.recipient}.`);
        } else if (status?.status === "FAILED") {
          setMessage(`University created. The notification email failed: ${status.reason}.`);
        } else {
          setMessage("University created.");
        }
      }
      setEditing(null);
      setCreating(false);
      setForm({ name: "", acronym: "", email: "", address: "", logo: "" });
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to save university.");
    }
  };

  const beginEdit = (university) => {
    setEditing(university);
    setCreating(true);
    setForm({
      name: university.name,
      acronym: university.acronym,
      email: university.email,
      address: university.address,
      logo: university.logo || "",
    });
  };

  const openAdminModal = (university) => {
    setAdminModal(university);
    setAdminForm({ name: "", email: "" });
    setAdminError("");
    setAdminMessage("");
  };

  const createUniversityAdmin = async (event) => {
    event.preventDefault();
    setAdminLoading(true);
    setAdminError("");
    setAdminMessage("");
    try {
      const response = await userService.createUniversityAdmin({
        name: adminForm.name,
        email: adminForm.email,
        universityId: adminModal._id,
      });
      const result = response.data.data;
      setAdminMessage(
        result?.invitationDelivery === "ACCEPTED"
          ? "University Administrator invited successfully."
          : `Account saved, but invitation email failed: ${result?.invitationError || "EMAIL_PROVIDER_REJECTED"}`
      );
    } catch (error) {
      setAdminError(error.response?.data?.message || "Unable to create University Administrator.");
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">PLATFORM MANAGEMENT</span><h1>Universities</h1></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setCreating(true); setForm({ name: "", acronym: "", email: "", address: "", logo: "" }); }}>Create university</button>
      </div>
      {message && <div className="form-alert">{message}</div>}
      {emailStatus?.status === "SMTP_ACCEPTED" && (
        <div className="form-alert success-alert">
          SMTP accepted the university notification for {emailStatus.recipient}.
        </div>
      )}
      {emailStatus?.status === "FAILED" && (
        <div className="form-alert">
          University saved, but the notification email failed: {emailStatus.reason}.
        </div>
      )}
      {creating && (
        <form className="panel inline-create form-grid" onSubmit={save}>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Acronym<input value={form.acronym} onChange={(e) => setForm({ ...form, acronym: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></label>
          <label className="span-2">Logo URL<input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} /></label>
          <div className="form-actions span-2"><button type="button" className="btn btn-secondary" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</button><button className="btn btn-primary">{editing ? "Save changes" : "Create university"}</button></div>
        </form>
      )}
      {adminModal && (
        <div className="modal-backdrop" role="presentation">
          <section className="application-review-modal university-admin-modal" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div className="modal-university-mark"><Building2 size={24} /></div>
              <div>
                <span className="eyebrow">UNIVERSITY ADMINISTRATOR</span>
                <h2>Create administrator</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setAdminModal(null)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="selected-university-banner">
              <span>Selected university</span>
              <strong>{adminModal.name} ({adminModal.acronym})</strong>
            </div>
            {adminError && <div className="form-alert">{adminError}</div>}
            {adminMessage && <div className="form-alert success-alert">{adminMessage}</div>}
            <form className="form-grid" onSubmit={createUniversityAdmin}>
              <label>Full name
                <input value={adminForm.name} onChange={(event) => setAdminForm((current) => ({ ...current, name: event.target.value }))} required />
              </label>
              <label>Email address
                <input type="email" value={adminForm.email} onChange={(event) => setAdminForm((current) => ({ ...current, email: event.target.value }))} required />
              </label>
              <div className="form-actions span-2">
                <button type="button" className="btn btn-secondary" onClick={() => setAdminModal(null)}>Cancel</button>
                <button className="btn btn-primary" disabled={adminLoading}>
                  <MailPlus size={16} /> {adminLoading ? "Sending invitation..." : "Create & send invitation"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {loading ? <Loading /> : universities.length === 0 ? <EmptyState title="No universities" /> : (
        <div className="university-grid">
          {universities.map((university) => (
            <article className="panel university-card" key={university._id}>
              <div className="university-card-header">
                <div className="university-logo">
                  {university.logo ? (
                    <img src={university.logo} alt={`${university.name} logo`} />
                  ) : (
                    <Building2 size={24} />
                  )}
                </div>
                <StatusBadge status={university.isActive ? "ACTIVE" : "SUSPENDED"} />
              </div>
              <div className="university-copy">
                <span className="university-acronym">{university.acronym}</span>
                <h3>{university.name}</h3>
                <dl className="university-details">
                  <div>
                    <dt>Email</dt>
                    <dd>{university.email}</dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd>{university.address}</dd>
                  </div>
                </dl>
              </div>
              <div className="university-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/platform-admin/universities/${university._id}`)}
                >
                  View Details
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/platform-admin/universities/${university._id}?tab=administrators`)}
                >
                  Manage University
                </button>
                <button className="btn btn-primary" onClick={() => openAdminModal(university)}>
                  Create University Admin
                </button>
                <button className="university-edit-action" type="button" onClick={() => beginEdit(university)}>
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
