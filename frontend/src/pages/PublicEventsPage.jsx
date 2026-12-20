import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { eventService } from "../services/resourceServices";
import { EmptyState, Loading, Pagination } from "../components/common";
import PublicHeader from "../components/PublicHeader";

export default function PublicEventsPage() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ search: "", category: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    eventService.list({
      page: filters.page,
      limit: 9,
      search: filters.search || undefined,
      category: filters.category || undefined,
      sort: "startDate",
    })
      .then((response) => {
        if (!active) return;
        setEvents(response.data.data || []);
        setPagination(response.data.pagination);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load events.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [filters]);

  const categories = [...new Set(events.map((event) => event.category).filter(Boolean))];

  return (
    <div className="public-site">
      <PublicHeader />
      <div className="public-page">
      <section className="public-hero">
        <div>
          <span className="eyebrow">DISCOVER CAMPUS LIFE</span>
          <h1>Find events that move you.</h1>
          <p>Explore published university events and join your campus community.</p>
        </div>
        <div className="hero-visual">
          <div className="hero-date"><strong><CalendarDays size={30} /></strong><span>CAMPUS</span></div>
          <div className="hero-ring ring-one" />
          <div className="hero-ring ring-two" />
        </div>
      </section>

      <section className="event-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            placeholder="Search events..."
          />
        </div>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
        >
          <option value="">All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </section>

      {loading ? <Loading label="Loading published events..." /> :
        error ? <div className="form-alert">{error}</div> :
        events.length === 0 ? <EmptyState title="No published events" text="Check back later for upcoming campus activities." /> :
        <div className="event-grid">
          {events.map((event) => (
            <article className="event-card" key={event._id}>
              <div className="event-card-cover">
                {event.coverImage ? <img src={event.coverImage} alt="" /> : <CalendarDays size={34} />}
                <span className="category-chip">{event.category}</span>
              </div>
              <div className="event-card-body">
                <p className="event-date">
                  {new Date(event.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </p>
                <h3>{event.title}</h3>
                <p className="event-meta"><MapPin size={15} /> {event.venue}</p>
                <p className="event-university">
                  {event.universityId?.name || "University event"}
                </p>
                <Link className="btn btn-secondary btn-wide" to={`/events/${event._id}`}>
                  View event
                </Link>
              </div>
            </article>
          ))}
        </div>}
      <Pagination pagination={pagination} onPageChange={(page) => setFilters({ ...filters, page })} />
      </div>
    </div>
  );
}
