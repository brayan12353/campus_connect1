import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { registrationService } from "../services/resourceServices";
import { EmptyState, Loading, Pagination, StatusBadge } from "../components/common";

export default function StudentRegistrationsPage() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const response = await registrationService.mine({
        page,
        limit: 10,
        status: status || undefined,
      });
      setRegistrations(response.data.data || []);
      setPagination(response.data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [status, page]);

  const cancel = async (eventId) => {
    if (!window.confirm("Cancel this event registration?")) return;
    try {
      await registrationService.cancel(eventId);
      setMessage("Registration cancelled.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to cancel.");
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">MY CAMPUS ACTIVITY</span><h1>My Registrations</h1></div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All registrations</option>
          <option value="REGISTERED">Registered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>
      {message && <div className="form-alert">{message}</div>}
      {loading ? <Loading /> : registrations.length === 0 ? (
        <EmptyState
          title="No registrations found"
          text="Explore published events and register for an activity."
          action={<button className="btn btn-primary" onClick={() => navigate("/events")}>Explore events</button>}
        />
      ) : (
        <div className="data-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Event</th><th>Date</th><th>Venue</th><th>Registration</th><th>Attendance</th><th /></tr></thead>
              <tbody>
                {registrations.map((registration) => (
                  <tr key={registration._id}>
                    <td><strong>{registration.eventId?.title}</strong><span className="table-sub">{registration.eventId?.category}</span></td>
                    <td>{registration.eventId?.startDate ? new Date(registration.eventId.startDate).toLocaleDateString() : "-"}</td>
                    <td>{registration.eventId?.venue || "-"}</td>
                    <td><StatusBadge status={registration.status} /></td>
                    <td><StatusBadge status={registration.attendanceStatus} /></td>
                    <td className="table-actions">
                      {registration.eventId?._id && (
                        <button className="btn btn-secondary" onClick={() => navigate(`/events/${registration.eventId._id}`)}>View</button>
                      )}
                      {registration.status === "REGISTERED" && (
                        <button className="btn btn-danger" onClick={() => cancel(registration.eventId._id)}>Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
