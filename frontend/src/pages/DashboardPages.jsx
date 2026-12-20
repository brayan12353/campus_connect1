import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Users, Building2, ClipboardCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  eventService,
  registrationService,
  universityApplicationService,
  universityService,
  userService,
} from "../services/resourceServices";
import { Loading, StatusBadge } from "../components/common";

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className={`stat-card stat-${tone || "blue"}`}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}

function EventList({ events, emptyText = "No events to display." }) {
  if (!events?.length) return <div className="empty-inline">{emptyText}</div>;
  return (
    <div className="activity-list">
      {events.slice(0, 5).map((event) => (
        <div className="activity-row" key={event._id}>
          <div className="activity-date">
            <strong>{new Date(event.startDate).getDate()}</strong>
            <span>{new Date(event.startDate).toLocaleDateString(undefined, { month: "short" })}</span>
          </div>
          <div className="activity-copy">
            <strong>{event.title}</strong>
            <span>{event.category} · {event.venue}</span>
          </div>
          <StatusBadge status={event.status} />
          <Link className="icon-button" to={`/events/${event._id}`}>›</Link>
        </div>
      ))}
    </div>
  );
}

export function StudentDashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      eventService.list({ page: 1, limit: 100, sort: "startDate" }),
      registrationService.mine({ page: 1, limit: 100 }),
    ]).then(([eventResponse, registrationResponse]) => {
      setEvents(eventResponse.data.data || []);
      setRegistrations(registrationResponse.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  const activeRegistrations = registrations.filter((item) => item.status === "REGISTERED");
  const attended = registrations.filter((item) => item.attendanceStatus === "PRESENT");
  const upcoming = activeRegistrations.filter((item) => item.eventId?.startDate && new Date(item.eventId.startDate) >= new Date());

  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">STUDENT OVERVIEW</span><h1>Welcome back, {user?.name?.split(" ")[0]}</h1></div>
        <Link className="btn btn-primary" to="/events">Explore events</Link>
      </div>
      <div className="stats-grid">
        <StatCard icon={CalendarDays} label="Available Events" value={events.length} tone="blue" />
        <StatCard icon={ClipboardCheck} label="My Registrations" value={activeRegistrations.length} tone="purple" />
        <StatCard icon={Clock3} label="Upcoming Events" value={upcoming.length} tone="orange" />
        <StatCard icon={CheckCircle2} label="Events Attended" value={attended.length} tone="green" />
      </div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-heading"><div><span>DISCOVER</span><h2>Published events</h2></div></div><EventList events={events} /></section>
        <section className="panel"><div className="panel-heading"><div><span>ACTIVITY</span><h2>My upcoming events</h2></div><Link to="/student/registrations">View all</Link></div><EventList events={activeRegistrations.map((item) => item.eventId).filter(Boolean)} /></section>
      </div>
    </div>
  );
}

export function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    eventService.list({ page: 1, limit: 100, sort: "-startDate" })
      .then((response) => setEvents(response.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  const count = (status) => events.filter((event) => event.status === status).length;
  return (
    <div>
      <div className="page-heading">
        <div><span className="eyebrow">ORGANIZER OVERVIEW</span><h1>Event operations</h1></div>
        <Link className="btn btn-primary" to="/organizer/events/create">Create event</Link>
      </div>
      <div className="stats-grid">
        <StatCard icon={CalendarDays} label="Total Events" value={events.length} tone="blue" />
        <StatCard icon={Clock3} label="Draft Events" value={count("DRAFT")} tone="gray" />
        <StatCard icon={ClipboardCheck} label="Pending Approval" value={count("PENDING")} tone="orange" />
        <StatCard icon={CheckCircle2} label="Published Events" value={count("PUBLISHED")} tone="green" />
      </div>
      <section className="panel"><div className="panel-heading"><div><span>RECENT</span><h2>My events</h2></div><Link to="/organizer/events">Manage all</Link></div><EventList events={events} /></section>
    </div>
  );
}

export function UniversityAdminDashboard() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      eventService.pending(),
      eventService.list({ page: 1, limit: 100, sort: "-startDate" }),
      userService.list({ page: 1, limit: 100 }),
    ]).then(([pendingResponse, eventResponse, userResponse]) => {
      setPending(pendingResponse.data.data || []);
      setEvents(eventResponse.data.data || []);
      setUsers(userResponse.data.data || []);
    }).catch(() => {
      setPending([]);
      setEvents([]);
      setUsers([]);
    }).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  const universityName = typeof user?.universityId === "object" ? user.universityId.name : "My University";
  return (
    <div>
      <div className="page-heading"><div><span className="eyebrow">{universityName}</span><h1>University overview</h1></div></div>
      <div className="stats-grid">
        <StatCard icon={CalendarDays} label="Total Events" value={events.length} tone="blue" />
        <StatCard icon={Clock3} label="Pending Approvals" value={pending.length} tone="orange" />
        <StatCard icon={CheckCircle2} label="Published Events" value={events.filter((e) => e.status === "PUBLISHED").length} tone="green" />
        <StatCard icon={Users} label="University Students" value={users.filter((person) => person.role === "STUDENT").length} tone="purple" />
        <StatCard icon={Users} label="University Users" value={users.length} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-heading"><div><span>APPROVALS</span><h2>Pending events</h2></div><Link to="/university-admin/approvals">Review all</Link></div><EventList events={pending} emptyText="No events waiting for review." /></section>
        <section className="panel"><div className="panel-heading"><div><span>PEOPLE</span><h2>Recent users</h2></div><Link to="/university-admin/users">View users</Link></div>
          {users.slice(0, 5).map((person) => <div className="person-row" key={person._id}><div className="avatar avatar-small">{person.name?.charAt(0)}</div><div><strong>{person.name}</strong><span>{person.role}</span></div><StatusBadge status={person.status} /></div>)}
        </section>
      </div>
    </div>
  );
}

export function PlatformAdminDashboard() {
  const [universities, setUniversities] = useState([]);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      universityService.list(),
      userService.list({ page: 1, limit: 100 }),
      eventService.list({ page: 1, limit: 100, sort: "-startDate" }),
      universityApplicationService.list({ page: 1, limit: 100 }),
    ]).then(([universityResponse, userResponse, eventResponse, applicationResponse]) => {
      setUniversities(universityResponse.data.data || []);
      setUsers(userResponse.data.data || []);
      setEvents(eventResponse.data.data || []);
      const applicationRows = applicationResponse.data.data || [];
      setApplications(applicationRows);
      setPendingApplications(
        applicationRows.filter((application) => application.status === "PENDING").length
      );
    }).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><span className="eyebrow">PLATFORM OVERVIEW</span><h1>CampusConnect platform</h1></div></div>
      <div className="stats-grid">
        <StatCard icon={Building2} label="Universities" value={universities.length} tone="blue" />
        <StatCard icon={Users} label="Users" value={users.length} tone="purple" />
        <StatCard icon={CalendarDays} label="Total Events" value={events.length} tone="orange" />
        <StatCard icon={CheckCircle2} label="Published Events" value={events.filter((e) => e.status === "PUBLISHED").length} tone="green" />
        <StatCard icon={ClipboardCheck} label="Pending Applications" value={pendingApplications} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-heading"><div><span>UNIVERSITIES</span><h2>University list</h2></div><Link to="/platform-admin/universities">Manage</Link></div>
          {universities.slice(0, 5).map((university) => <div className="person-row" key={university._id}><div className="avatar avatar-small"><Building2 size={15} /></div><div><strong>{university.name}</strong><span>{university.acronym}</span></div></div>)}
        </section>
        <section className="panel"><div className="panel-heading"><div><span>ACTIVITY</span><h2>Recent events</h2></div></div><EventList events={events} /></section>
        <section className="panel"><div className="panel-heading"><div><span>AFFILIATIONS</span><h2>Recent applications</h2></div><Link to="/platform-admin/university-applications">Review</Link></div>
          {applications.length === 0 ? (
            <div className="empty-inline">No university applications.</div>
          ) : applications.slice(0, 5).map((application) => (
            <div className="person-row" key={application._id}>
              <div className="avatar avatar-small"><Building2 size={15} /></div>
              <div><strong>{application.universityName}</strong><span>{application.acronym}</span></div>
              <StatusBadge status={application.status} />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
