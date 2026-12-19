import { useEffect, useState } from "react";
import { eventService, userService, universityService } from "../services/resourceServices";
import { EmptyState, Loading, Pagination, StatusBadge } from "../components/common";

export function UniversityApprovalsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const response = await eventService.pending();
      setEvents(response.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const review = async (eventId, decision) => {
    if (decision === "REJECT" && !reason.trim()) {
      setMessage("A rejection reason is required.");
      return;
    }
    try {
      await eventService.review(eventId, decision === "REJECT"
        ? { decision, rejectionReason: reason }
        : { decision });
      setMessage(decision === "APPROVE" ? "Event approved." : "Event rejected.");
      setRejecting(null);
      setReason("");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to review event.");
    }
  };

  return (
    <div>
      <div className="page-heading"><div><span className="eyebrow">UNIVERSITY REVIEW</span><h1>Pending approvals</h1></div></div>
      {message && <div className="form-alert">{message}</div>}
      {loading ? <Loading /> : events.length === 0 ? <EmptyState title="No pending events" text="All submitted events have been reviewed." /> :
        <div className="approval-list">
          {events.map((event) => (
            <article className="panel approval-card" key={event._id}>
              <div className="approval-main">
                <span className="category-chip">{event.category}</span>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
                <div className="approval-meta">
                  <span>{new Date(event.startDate).toLocaleString()}</span>
                  <span>{event.venue}</span>
                  <span>Organizer: {event.organizerId?.name || "-"}</span>
                </div>
              </div>
              <div className="approval-actions">
                <button className="btn btn-primary" onClick={() => review(event._id, "APPROVE")}>Approve</button>
                <button className="btn btn-danger" onClick={() => setRejecting(event._id)}>Reject</button>
              </div>
              {rejecting === event._id && (
                <div className="rejection-box span-2">
                  <textarea rows="3" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain what the organizer should change..." />
                  <button className="btn btn-danger" onClick={() => review(event._id, "REJECT")}>Submit rejection</button>
                </div>
              )}
            </article>
          ))}
        </div>}
    </div>
  );
}

export function UniversityUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const load = async () => {
    setLoading(true);
    try {
      const response = await userService.list({
        page, limit: 20, role: role || undefined, status: status || undefined,
      });
      setUsers(response.data.data || []);
      setPagination(response.data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, role, status]);

  const setAccountStatus = async (id, nextStatus) => {
    try {
      await userService.setStatus(id, nextStatus);
      setMessage(`Account ${nextStatus.toLowerCase()}.`);
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update account.");
    }
  };

  const createOrganizer = async (event) => {
    event.preventDefault();
    try {
      await userService.createEventOrganizer(form);
      setMessage("Event organizer created.");
      setShowCreate(false);
      setForm({ name: "", email: "", password: "" });
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to create organizer.");
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">USER MANAGEMENT</span><h1>University users</h1></div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create organizer</button>
      </div>
      {message && <div className="form-alert">{message}</div>}
      {showCreate && (
        <form className="panel inline-create form-grid" onSubmit={createOrganizer}>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="btn btn-primary">Create</button></div>
        </form>
      )}
      <div className="filter-bar">
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option><option value="EVENT_ORGANIZER">Event Organizer</option><option value="STUDENT">Student</option><option value="UNIVERSITY_ADMIN">University Admin</option>
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option>
        </select>
      </div>
      {loading ? <Loading /> : (
        <div className="data-card table-scroll">
          <table><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{users.map((person) => (
              <tr key={person._id}>
                <td><strong>{person.name}</strong><span className="table-sub">{person.email}</span></td>
                <td>{person.role?.replaceAll("_", " ")}</td>
                <td><StatusBadge status={person.status} /></td>
                <td>
                  {person.role !== "UNIVERSITY_ADMIN" && person.role !== "PLATFORM_ADMIN" && (
                    person.status === "SUSPENDED"
                      ? <button className="btn btn-primary" onClick={() => setAccountStatus(person._id, "ACTIVE")}>Reactivate</button>
                      : <button className="btn btn-danger" onClick={() => setAccountStatus(person._id, "SUSPENDED")}>Suspend</button>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}

export function PlatformUsersPage() {
  const [users, setUsers] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", universityId: "" });

  const load = async () => {
    const [userResponse, universityResponse] = await Promise.all([
      userService.list({ page, limit: 20, role: role || undefined, status: status || undefined }),
      universityService.list(),
    ]);
    setUsers(userResponse.data.data || []);
    setPagination(userResponse.data.pagination);
    setUniversities(universityResponse.data.data || []);
  };

  useEffect(() => { load().catch(() => setMessage("Unable to load users.")); }, [page, role, status]);

  const setAccountStatus = async (id, nextStatus) => {
    try {
      await userService.setStatus(id, nextStatus);
      setMessage(`Account ${nextStatus.toLowerCase()}.`);
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update account.");
    }
  };

  const createUniversityAdmin = async (event) => {
    event.preventDefault();
    try {
      await userService.createUniversityAdmin(form);
      setMessage("University administrator created.");
      setShowCreate(false);
      setForm({ name: "", email: "", password: "", universityId: "" });
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to create administrator.");
    }
  };

  return (
    <div>
      <div className="page-heading"><div><span className="eyebrow">PLATFORM MANAGEMENT</span><h1>Platform users</h1></div><button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create university admin</button></div>
      {message && <div className="form-alert">{message}</div>}
      {showCreate && (
        <form className="panel inline-create form-grid" onSubmit={createUniversityAdmin}>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <label>University<select value={form.universityId} onChange={(e) => setForm({ ...form, universityId: e.target.value })} required><option value="">Select university</option>{universities.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}</select></label>
          <div className="form-actions span-2"><button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="btn btn-primary">Create</button></div>
        </form>
      )}
      <div className="filter-bar">
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">All roles</option><option value="UNIVERSITY_ADMIN">University Admin</option><option value="EVENT_ORGANIZER">Event Organizer</option><option value="STUDENT">Student</option><option value="PLATFORM_ADMIN">Platform Admin</option></select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option></select>
      </div>
      <div className="data-card table-scroll">
        <table><thead><tr><th>User</th><th>Role</th><th>University</th><th>Status</th><th>Actions</th></tr></thead><tbody>{users.map((person) => (
          <tr key={person._id}><td><strong>{person.name}</strong><span className="table-sub">{person.email}</span></td><td>{person.role?.replaceAll("_", " ")}</td><td>{person.universityId?.name || "-"}</td><td><StatusBadge status={person.status} /></td><td>{person.role !== "PLATFORM_ADMIN" && (person.status === "SUSPENDED" ? <button className="btn btn-primary" onClick={() => setAccountStatus(person._id, "ACTIVE")}>Reactivate</button> : <button className="btn btn-danger" onClick={() => setAccountStatus(person._id, "SUSPENDED")}>Suspend</button>)}</td></tr>
        ))}</tbody></table>
      </div>
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
