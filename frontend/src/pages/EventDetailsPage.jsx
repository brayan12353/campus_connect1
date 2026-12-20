import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { eventService, registrationService } from "../services/resourceServices";
import { Loading, StatusBadge } from "../components/common";
import PublicHeader from "../components/PublicHeader";

export default function EventDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const response = await eventService.get(id);
      setEvent(response.data.data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Event not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const register = async () => {
    setActionMessage("");
    try {
      await registrationService.register(id);
      setActionMessage("Registration successful.");
      await load();
    } catch (requestError) {
      setActionMessage(requestError.response?.data?.message || "Unable to register.");
    }
  };

  if (loading) {
    return (
      <div className="public-site">
        <PublicHeader />
        <Loading label="Loading event..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-site">
        <PublicHeader />
        <div className="public-page">
          <Link className="back-link" to="/events">
            <ArrowLeft size={17} /> Back to Events
          </Link>
          <div className="form-alert">{error}</div>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const available =
    typeof event.registeredCount === "number"
      ? Math.max(event.capacity - event.registeredCount, 0)
      : null;

  return (
    <div className="public-site">
      <PublicHeader />
      <div className="detail-page public-detail-page">
        <Link className="back-link" to="/events">
          <ArrowLeft size={17} /> Back to Events
        </Link>
        <div className="event-detail-cover">
          {event.coverImage ? (
            <img src={event.coverImage} alt="" />
          ) : (
            <CalendarDays size={58} />
          )}
          {user && (user.role === "STUDENT" || user.role === "PLATFORM_ADMIN") && (
            <StatusBadge status={event.status} />
          )}
        </div>
        <div className="event-detail-grid">
          <article className="panel event-detail-main">
            <span className="category-chip">{event.category}</span>
            <h1>{event.title}</h1>
            <p className="event-description">{event.description}</p>
            <div className="detail-section">
              <h3>Event information</h3>
              <div className="detail-list">
                <div>
                  <MapPin size={18} />
                  <span><small>Venue</small><strong>{event.venue}</strong></span>
                </div>
                <div>
                  <CalendarDays size={18} />
                  <span><small>Starts</small><strong>{new Date(event.startDate).toLocaleString()}</strong></span>
                </div>
                <div>
                  <CalendarDays size={18} />
                  <span><small>Ends</small><strong>{new Date(event.endDate).toLocaleString()}</strong></span>
                </div>
                <div>
                  <Users size={18} />
                  <span>
                    <small>Capacity</small>
                    <strong>
                      {available === null ? event.capacity : `${available} places available`}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </article>

          <aside className="panel event-registration-card">
            <h3>Registration</h3>
            <p>{event.universityId?.name || "University event"}</p>
            {actionMessage && <div className="form-alert">{actionMessage}</div>}
            {!user ? (
              <Link className="btn btn-primary btn-wide" to="/login">
                Sign in to register
              </Link>
            ) : user.role === "STUDENT" ? (
              <button
                className="btn btn-primary btn-wide"
                onClick={register}
                disabled={available === 0}
              >
                {available === 0 ? "Event full" : "Register for event"}
              </button>
            ) : (
              <p className="muted">Registration is available only to students.</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
