import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Building2, CalendarDays, GraduationCap, MailPlus, RefreshCw, UserPlus, Users, X } from "lucide-react";
import {
  eventService,
  universityService,
  userService,
} from "../services/resourceServices";
import {
  Loading,
  Pagination,
  StatusBadge,
} from "../components/common";

export default function UniversityDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [university, setUniversity] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminModal, setAdminModal] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: "", email: "" });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [resendingId, setResendingId] = useState("");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "administrators") {
      setActiveTab("administrators");
      setRole("UNIVERSITY_ADMIN");
    }
  }, [searchParams]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [universityResponse, directoryResponse, eventResponse] =
        await Promise.all([
          universityService.get(id),
          userService.universityDirectory(id, {
            page,
            limit: 100,
            role: role || undefined,
            status: status || undefined,
            search: search || undefined,
          }),
          eventService.list({ page: 1, limit: 100, sort: "-startDate" }),
        ]);

      setUniversity(universityResponse.data.data);
      setUsers(directoryResponse.data.users || []);
      setPagination(directoryResponse.data.pagination);

      const universityEvents = (eventResponse.data.data || []).filter((event) => {
        const eventUniversityId =
          typeof event.universityId === "object"
            ? event.universityId._id
            : event.universityId;
        return String(eventUniversityId) === String(id);
      });
      setEvents(universityEvents);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load university workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id, page, role, status]);

  const openAdminModal = () => {
    setAdminForm({ name: "", email: "" });
    setAdminError("");
    setAdminMessage("");
    setAdminModal(true);
  };

  const createAdmin = async (event) => {
    event.preventDefault();
    setAdminLoading(true);
    setAdminError("");
    setAdminMessage("");
    try {
      const response = await userService.createUniversityAdmin({
        name: adminForm.name,
        email: adminForm.email,
        universityId: id,
      });
      const result = response.data.data;
      setAdminMessage(
        result?.invitationDelivery === "ACCEPTED"
          ? "University Administrator invited successfully."
          : `Account saved, but the invitation email failed: ${result?.invitationError || "EMAIL_PROVIDER_REJECTED"}`
      );
      await load();
    } catch (requestError) {
      setAdminError(requestError.response?.data?.message || "Unable to create University Administrator.");
    } finally {
      setAdminLoading(false);
    }
  };

  const resendInvitation = async (adminId) => {
    setResendingId(adminId);
    setAdminError("");
    setAdminMessage("");
    try {
      const response = await userService.resendInvitation(adminId);
      const result = response.data.data;
      setAdminMessage(
        result?.invitationDelivery === "ACCEPTED"
          ? "Invitation resent successfully."
          : `Invitation retry failed: ${result?.invitationError || "EMAIL_PROVIDER_REJECTED"}`
      );
      await load();
    } catch (requestError) {
      setAdminError(requestError.response?.data?.message || "Unable to resend invitation.");
    } finally {
      setResendingId("");
    }
  };

  const students = users.filter((user) => user.role === "STUDENT");
  const organizers = users.filter((user) => user.role === "EVENT_ORGANIZER");
  const administrators = users.filter((user) => user.role === "UNIVERSITY_ADMIN");
  const publishedEvents = events.filter((event) => event.status === "PUBLISHED");
  const pendingEvents = events.filter((event) => event.status === "PENDING");

  if (loading) return <Loading label="Loading university workspace..." />;
  if (error) return <div className="form-alert">{error}</div>;
  if (!university) return null;

  return (
    <div className="university-details-page">
      <header className="university-workspace-header">
        <div className="university-workspace-mark">
          {university.logo ? (
            <img src={university.logo} alt="" />
          ) : (
            <Building2 size={28} />
          )}
        </div>
        <div>
          <span className="eyebrow">UNIVERSITY WORKSPACE</span>
          <h1>{university.name}</h1>
          <p>{university.acronym} · {university.email}</p>
        </div>
        <StatusBadge status={university.isActive ? "ACTIVE" : "SUSPENDED"} />
        <button className="btn btn-primary" type="button" onClick={openAdminModal}>
          <UserPlus size={16} /> Create University Admin
        </button>
      </header>

      {adminError && <div className="form-alert">{adminError}</div>}
      {adminMessage && <div className="form-alert success-alert">{adminMessage}</div>}

      <div className="stats-grid university-detail-stats">
        <div className="stat-card stat-blue">
          <div className="stat-icon"><Users size={20} /></div>
          <div><span>Students</span><strong>{students.length}</strong></div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon"><Users size={20} /></div>
          <div><span>Organizers</span><strong>{organizers.length}</strong></div>
        </div>
        <div className="stat-card stat-orange">
          <div className="stat-icon"><CalendarDays size={20} /></div>
          <div><span>Pending events</span><strong>{pendingEvents.length}</strong></div>
        </div>
        <div className="stat-card stat-gray">
          <div className="stat-icon"><UserPlus size={20} /></div>
          <div><span>University Admins</span><strong>{administrators.length}</strong></div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon"><GraduationCap size={20} /></div>
          <div><span>Published events</span><strong>{publishedEvents.length}</strong></div>
        </div>
      </div>

      <nav className="university-tabs">
        {[
          ["overview", "Overview"],
          ["students", "Students"],
          ["organizers", "Event Organizers"],
          ["administrators", "University Administrators"],
          ["events", "Events"],
        ].map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={activeTab === key ? "active" : ""}
            onClick={() => {
              setActiveTab(key);
              setRole(
                key === "students"
                  ? "STUDENT"
                  : key === "organizers"
                    ? "EVENT_ORGANIZER"
                    : key === "administrators"
                      ? "UNIVERSITY_ADMIN"
                      : ""
              );
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <div className="dashboard-grid">
          <section className="panel">
            <div className="panel-heading">
              <div><span>UNIVERSITY</span><h2>Overview</h2></div>
            </div>
            <dl className="university-overview-list">
              <div><dt>Address</dt><dd>{university.address}</dd></div>
              <div><dt>Official email</dt><dd>{university.email}</dd></div>
              <div><dt>Website</dt><dd>{university.website || "-"}</dd></div>
              <div><dt>Administrators</dt><dd>{administrators.length}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div><span>ACTIVITY</span><h2>Recent events</h2></div>
            </div>
            {events.slice(0, 5).map((event) => (
              <div className="person-row" key={event._id}>
                <div className="avatar avatar-small"><CalendarDays size={14} /></div>
                <div><strong>{event.title}</strong><span>{event.category}</span></div>
                <StatusBadge status={event.status} />
              </div>
            ))}
          </section>
        </div>
      )}

      {["students", "organizers", "administrators"].includes(activeTab) && (
        <section className="panel">
          {activeTab === "administrators" && (
            <div className="panel-heading">
              <div><span>ACCOUNT MANAGEMENT</span><h2>University Administrators</h2></div>
              <button type="button" className="btn btn-primary" onClick={openAdminModal}>
                <UserPlus size={16} /> Create University Admin
              </button>
            </div>
          )}
          <div className="filter-bar">
            <div className="search-box">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") load();
                }}
                placeholder="Search name or email"
              />
            </div>
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All roles</option>
              <option value="STUDENT">Students</option>
              <option value="EVENT_ORGANIZER">Event Organizers</option>
              <option value="UNIVERSITY_ADMIN">University Administrators</option>
            </select>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INVITED">Invited</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

          <div className="data-card table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  {activeTab === "administrators" && <th>Invitation</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td>{user.role.replaceAll("_", " ")}</td>
                    <td><StatusBadge status={user.status} /></td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    {activeTab === "administrators" && (
                      <td>
                        {user.status === "INVITED" ? (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={resendingId === user._id}
                            onClick={() => resendInvitation(user._id)}
                          >
                            <RefreshCw size={14} /> {resendingId === user._id ? "Resending..." : "Resend Invitation"}
                          </button>
                        ) : user.status === "ACTIVE" ? (
                          <StatusBadge status="ACTIVE" />
                        ) : (
                          <span className="muted">No invitation action</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {activeTab === "administrators" && administrators.length === 0 && (
            <div className="empty-inline">No University Administrator assigned yet.</div>
          )}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </section>
      )}

      {activeTab === "events" && (
        <section className="panel">
          <div className="data-card table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event._id}>
                    <td><strong>{event.title}</strong></td>
                    <td>{event.category}</td>
                    <td>{new Date(event.startDate).toLocaleDateString()}</td>
                    <td><StatusBadge status={event.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {adminModal && (
        <div className="modal-backdrop" role="presentation">
          <section className="application-review-modal university-admin-modal" role="dialog" aria-modal="true" aria-label="Create University Administrator">
            <div className="modal-heading">
              <div className="modal-university-mark"><Building2 size={24} /></div>
              <div>
                <span className="eyebrow">UNIVERSITY ADMINISTRATOR</span>
                <h2>Create administrator</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setAdminModal(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="selected-university-banner">
              <span>Selected university</span>
              <strong>{university.name} ({university.acronym})</strong>
            </div>
            {adminError && <div className="form-alert">{adminError}</div>}
            {adminMessage && <div className="form-alert success-alert">{adminMessage}</div>}
            <form className="form-grid" onSubmit={createAdmin}>
              <label>
                Full name
                <input
                  value={adminForm.name}
                  onChange={(event) => setAdminForm((current) => ({ ...current, name: event.target.value }))}
                  required
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  value={adminForm.email}
                  onChange={(event) => setAdminForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </label>
              <div className="form-actions span-2">
                <button type="button" className="btn btn-secondary" onClick={() => setAdminModal(false)}>Cancel</button>
                <button className="btn btn-primary" disabled={adminLoading}>
                  <MailPlus size={16} /> {adminLoading ? "Sending invitation..." : "Create & send invitation"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
