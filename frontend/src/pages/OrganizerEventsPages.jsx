import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eventService, registrationService } from "../services/resourceServices";
import { EmptyState, Loading, Pagination, StatusBadge } from "../components/common";

export function OrganizerEventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const response = await eventService.list({ page, limit: 10, sort: "-startDate" });
      setEvents(response.data.data || []);
      setPagination(response.data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page]);

  const submit = async (id) => {
    try {
      await eventService.submit(id);
      setMessage("Event submitted for approval.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to submit event.");
    }
  };

  const cancel = async (id) => {
    if (!window.confirm("Cancel this event?")) return;
    try {
      await eventService.cancel(id);
      setMessage("Event cancelled.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to cancel.");
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">EVENT MANAGEMENT</span><h1>My events</h1></div>
        <button className="btn btn-primary" onClick={() => navigate("/organizer/events/create")}>Create event</button>
      </div>
      {message && <div className="form-alert">{message}</div>}
      {loading ? <Loading /> : events.length === 0 ? <EmptyState title="No events yet" text="Create your first campus event." /> : (
        <div className="data-card table-scroll">
          <table>
            <thead><tr><th>Event</th><th>Date</th><th>Venue</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {events.map((event) => (
                <tr key={event._id}>
                  <td><strong>{event.title}</strong><span className="table-sub">{event.category}</span></td>
                  <td>{new Date(event.startDate).toLocaleDateString()}</td>
                  <td>{event.venue}</td>
                  <td><StatusBadge status={event.status} /></td>
                  <td className="table-actions">
                    <button className="btn btn-secondary" onClick={() => navigate(`/events/${event._id}`)}>View</button>
                    {(event.status === "DRAFT" || event.status === "REJECTED") && (
                      <>
                        <button className="btn btn-secondary" onClick={() => navigate(`/organizer/events/${event._id}/edit`)}>Edit</button>
                        <button className="btn btn-primary" onClick={() => submit(event._id)}>Submit</button>
                      </>
                    )}
                    {event.status === "PUBLISHED" && (
                      <button className="btn btn-secondary" onClick={() => navigate(`/organizer/events/${event._id}/attendees`)}>Attendees</button>
                    )}
                    {event.status !== "CANCELLED" && event.status !== "PUBLISHED" && (
                      <button className="btn btn-danger" onClick={() => cancel(event._id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}

export function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", category: "", venue: "",
    startDate: "", endDate: "", capacity: 50, coverImage: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    eventService.get(id).then((response) => {
      const event = response.data.data;
      setForm({
        title: event.title,
        description: event.description,
        category: event.category,
        venue: event.venue,
        startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : "",
        endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : "",
        capacity: event.capacity,
        coverImage: event.coverImage || "",
      });
    }).catch((requestError) => setError(requestError.response?.data?.message || "Unable to load event."));
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = {
        ...form,
        capacity: Number(form.capacity),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      };
      const response = id
        ? await eventService.update(id, data)
        : await eventService.create(data);
      navigate(`/events/${response.data.data._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-heading"><div><span className="eyebrow">EVENT DETAILS</span><h1>{id ? "Edit event" : "Create event"}</h1></div></div>
      {error && <div className="form-alert">{error}</div>}
      <form className="panel form-grid" onSubmit={submit}>
        <label className="span-2">Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label className="span-2">Description<textarea rows="5" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></label>
        <label>Venue<input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} required /></label>
        <label>Start date<input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></label>
        <label>End date<input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></label>
        <label>Capacity<input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required /></label>
        <label>Cover image URL<input type="url" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} /></label>
        <div className="form-actions span-2">
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/organizer/events")}>Cancel</button>
          <button className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : id ? "Save changes" : "Create draft"}</button>
        </div>
      </form>
    </div>
  );
}

export function EventAttendeesPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const [eventResponse, attendeeResponse, statsResponse] = await Promise.all([
      eventService.get(id),
      registrationService.attendees(id, { page, limit: 20, attendanceStatus: attendanceStatus || undefined }),
      registrationService.statistics(id),
    ]);
    setEvent(eventResponse.data.data);
    setRegistrations(attendeeResponse.data.data || []);
    setPagination(attendeeResponse.data.pagination);
    setStats(statsResponse.data.data);
  };

  useEffect(() => { load().catch((error) => setMessage(error.response?.data?.message || "Unable to load attendees.")); }, [id, page, attendanceStatus]);

  const mark = async (registrationId, attendanceStatusValue) => {
    try {
      await registrationService.attendance(id, registrationId, { attendanceStatus: attendanceStatusValue });
      setMessage(`Attendance marked ${attendanceStatusValue.toLowerCase()}.`);
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to mark attendance.");
    }
  };

  return (
    <div>
      <div className="page-heading"><div><span className="eyebrow">ATTENDANCE</span><h1>{event?.title || "Event attendees"}</h1></div>
        <select value={attendanceStatus} onChange={(e) => { setAttendanceStatus(e.target.value); setPage(1); }}>
          <option value="">All attendance</option><option value="NOT_MARKED">Not marked</option><option value="PRESENT">Present</option><option value="ABSENT">Absent</option>
        </select>
      </div>
      {message && <div className="form-alert">{message}</div>}
      {stats && <div className="stats-grid stats-grid-small">
        <div className="stat-card stat-blue"><div><span>Registered</span><strong>{stats.totalRegistered}</strong></div></div>
        <div className="stat-card stat-green"><div><span>Present</span><strong>{stats.present}</strong></div></div>
        <div className="stat-card stat-red"><div><span>Absent</span><strong>{stats.absent}</strong></div></div>
        <div className="stat-card stat-orange"><div><span>Not marked</span><strong>{stats.notMarked}</strong></div></div>
      </div>}
      <div className="data-card table-scroll">
        <table>
          <thead><tr><th>Student</th><th>Registered</th><th>Status</th><th>Attendance</th><th>Actions</th></tr></thead>
          <tbody>{registrations.map((registration) => (
            <tr key={registration._id}>
              <td><strong>{registration.studentId?.name}</strong><span className="table-sub">{registration.studentId?.email}</span></td>
              <td>{new Date(registration.registeredAt).toLocaleDateString()}</td>
              <td><StatusBadge status={registration.status} /></td>
              <td><StatusBadge status={registration.attendanceStatus} /></td>
              <td className="table-actions">
                {registration.status === "REGISTERED" && (
                  <>
                    <button className="btn btn-secondary" onClick={() => mark(registration._id, "PRESENT")}>Present</button>
                    <button className="btn btn-danger" onClick={() => mark(registration._id, "ABSENT")}>Absent</button>
                  </>
                )}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
