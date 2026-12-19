import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { universityService } from "../services/resourceServices";
import { EmptyState, Loading, StatusBadge } from "../components/common";

export default function PlatformUniversitiesPage() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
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
        await universityService.create(form);
        setMessage("University created.");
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

  const remove = async (university) => {
    if (!window.confirm(`Delete ${university.name}?`)) return;
    try {
      await universityService.remove(university._id);
      setMessage("University deleted.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete university.");
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">PLATFORM MANAGEMENT</span><h1>Universities</h1></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setCreating(true); setForm({ name: "", acronym: "", email: "", address: "", logo: "" }); }}>Create university</button>
      </div>
      {message && <div className="form-alert">{message}</div>}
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
      {loading ? <Loading /> : universities.length === 0 ? <EmptyState title="No universities" /> : (
        <div className="university-grid">
          {universities.map((university) => (
            <article className="panel university-card" key={university._id}>
              <div className="university-logo"><Building2 size={24} /></div>
              <div className="university-copy"><span>{university.acronym}</span><h3>{university.name}</h3><p>{university.email}</p><p>{university.address}</p></div>
              <StatusBadge status={university.isActive ? "ACTIVE" : "SUSPENDED"} />
              <div className="university-actions"><button className="btn btn-secondary" onClick={() => beginEdit(university)}>Edit</button><button className="btn btn-danger" onClick={() => remove(university)}>Delete</button></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
