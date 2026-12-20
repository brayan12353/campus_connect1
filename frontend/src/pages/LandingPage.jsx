import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Compass,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import { eventService } from "../services/resourceServices";
import { StatusBadge } from "../components/common";
import { useAuth } from "../context/AuthContext";

const COPYRIGHT_YEAR = 2026;

export default function LandingPage() {
  const [publishedEvents, setPublishedEvents] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    eventService
      .list({ page: 1, limit: 3, sort: "startDate" })
      .then((response) => {
        if (active) setPublishedEvents(response.data.data || []);
      })
      .catch(() => {
        if (active) setPublishedEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="public-site">
      <PublicHeader />
      <main>
        <section className="landing-hero">
          <div className="landing-copy">
            <span className="landing-kicker"><Sparkles size={15} /> Campus life, connected</span>
            <h1>
              <span>Connect. Participate.</span>
              <span>Experience Campus Life.</span>
            </h1>
            <p>
              CampusConnect brings university students, event organizers, and
              campus communities together through events and extracurricular activities.
            </p>
            <div className="landing-actions">
              <Link className="btn btn-primary" to="/events">Explore Events <CalendarDays size={17} /></Link>
              <Link className="btn btn-secondary" to={user ? "/profile" : "/register"}>{user ? "My Account" : "Get Started"}</Link>
            </div>
            <div className="landing-trust">
              <span><CheckCircle2 size={16} /> University-focused</span>
              <span><ShieldCheck size={16} /> Verified workflows</span>
            </div>
          </div>

          <div className="landing-visual" aria-hidden="true">
            <div className="dashboard-preview">
              <div className="dashboard-preview-bar">
                <div className="preview-brand"><GraduationCap size={18} /><span>CampusConnect</span></div>
                <div className="preview-dots"><i /><i /><i /></div>
              </div>
              <div className="dashboard-preview-body">
                <aside>
                  <span className="preview-nav active"><LayoutDashboard size={15} /></span>
                  <span className="preview-nav"><CalendarDays size={15} /></span>
                  <span className="preview-nav"><Users size={15} /></span>
                </aside>
                <div className="preview-content">
                  <div className="preview-heading">
                    <div><small>Campus overview</small><strong>Discover what's next</strong></div>
                    <span className="preview-avatar">C</span>
                  </div>
                  <div className="preview-stat-row">
                    <div><small>Events</small><strong>{publishedEvents.length}</strong></div>
                    <div><small>Community</small><strong>Campus</strong></div>
                  </div>
                  <div className="preview-events">
                    {(publishedEvents.length ? publishedEvents : [null, null]).slice(0, 2).map((event, index) => (
                      <div className="preview-event" key={event?._id || index}>
                        <span className={`preview-event-icon preview-event-icon-${index}`}>
                          {index === 0 ? <CalendarDays size={16} /> : <Users size={16} />}
                        </span>
                        <div>
                          <strong>{event?.title || "Upcoming campus activity"}</strong>
                          <small>{event?.venue || "Discover published events"}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="floating-event-card floating-event-card-one">
              <span><CalendarDays size={16} /></span>
              <div><small>Featured event</small><strong>{publishedEvents[0]?.title || "Campus activity"}</strong></div>
            </div>
            <div className="floating-event-card floating-event-card-two">
              <span><Users size={16} /></span>
              <div><small>Community</small><strong>Join & participate</strong></div>
            </div>
            <div className="landing-orb landing-orb-one" />
            <div className="landing-orb landing-orb-two" />
          </div>
        </section>

        <section className="landing-features" id="features" data-reveal>
          <article>
            <span><Compass size={21} /></span>
            <div><h3>Discover Events</h3><p>Explore published activities by university, category, and date.</p></div>
          </article>
          <article>
            <span><Users size={21} /></span>
            <div><h3>Join Activities</h3><p>Register for events and keep your campus activity organized.</p></div>
          </article>
          <article>
            <span><LayoutDashboard size={21} /></span>
            <div><h3>Manage Events</h3><p>Organizers and university teams review, publish, and coordinate activities.</p></div>
          </article>
          <article>
            <span><Sparkles size={21} /></span>
            <div><h3>Build Connections</h3><p>Meet communities and participate in experiences across campus life.</p></div>
          </article>
        </section>

        <section className="landing-statistics" data-reveal>
          <div>
            <span className="eyebrow">CAMPUSCONNECT AT A GLANCE</span>
            <h2>Discover what is happening now.</h2>
          </div>
          <div className="landing-stat-grid">
            <article><strong>{publishedEvents.length}</strong><span>Published events on this view</span></article>
            <article><strong>Live</strong><span>Event discovery from the platform API</span></article>
            <article><strong>4</strong><span>Role-based campus experiences</span></article>
          </div>
        </section>

        <section className="landing-how" id="about" data-reveal>
          <div className="landing-section-heading">
            <div><span className="eyebrow">HOW IT WORKS</span><h2>From discovery to participation</h2></div>
          </div>
          <div className="how-grid">
            <article><span>01</span><h3>Find an event</h3><p>Browse public events and choose an activity that fits your interests.</p></article>
            <article><span>02</span><h3>Join your university</h3><p>Create a student account and connect it to an active university.</p></article>
            <article><span>03</span><h3>Take part</h3><p>Register for the event and track your participation from your dashboard.</p></article>
          </div>
        </section>

        <section className="landing-benefits" data-reveal>
          <article>
            <span className="eyebrow">FOR STUDENTS</span>
            <h2>More ways to be involved.</h2>
            <p>Discover activities, register with confidence, and keep event participation in one place.</p>
          </article>
          <article>
            <span className="eyebrow">FOR UNIVERSITIES</span>
            <h2>A clearer event workflow.</h2>
            <p>Give administrators and organizers secure tools for approvals, publishing, and university management.</p>
          </article>
        </section>

        {!user && (
        <section className="landing-partnership">
          <div>
            <span className="eyebrow">UNIVERSITY PARTNERSHIPS</span>
            <h2>Bring your university to CampusConnect.</h2>
            <p>
              Submit a self-service affiliation application for Platform
              Administrator review. Applications are activated only after approval.
            </p>
          </div>
          <Link className="btn btn-primary" to="/universities/apply">
            Register Your University
          </Link>
        </section>
        )}
        <section className="landing-events">
          <div className="landing-section-heading">
            <div>
              <span className="eyebrow">LIVE DISCOVERY</span>
              <h2>Published campus events</h2>
            </div>
            <Link to="/events">Explore all events</Link>
          </div>
          {publishedEvents.length === 0 ? (
            <div className="landing-events-empty">
              No published events are available right now.
            </div>
          ) : (
            <div className="landing-event-grid">
              {publishedEvents.map((event) => (
                <article className="landing-event-card" key={event._id}>
                  <div className="landing-event-cover">
                    {event.coverImage ? (
                      <img src={event.coverImage} alt="" />
                    ) : (
                      <CalendarDays size={34} />
                    )}
                    <StatusBadge status={event.status} />
                  </div>
                  <div>
                    <span>{event.category}</span>
                    <h3>{event.title}</h3>
                    <p>{event.venue}</p>
                    <p>{new Date(event.startDate).toLocaleDateString()}</p>
                    <Link className="btn btn-secondary" to={`/events/${event._id}`}>
                      View event
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      <section className="landing-final-cta" id="contact" data-reveal>
        <div>
          <span className="eyebrow">YOUR CAMPUS, MORE CONNECTED</span>
          <h2>Ready to experience campus life?</h2>
        </div>
        <div className="landing-actions">
          <Link className="btn btn-primary" to="/events">Explore Events</Link>
          <Link className="btn btn-secondary" to="/register">Get Started</Link>
        </div>
      </section>
      </main>
      <footer className="public-footer">
        <div className="public-footer-inner">
          <div>
            <strong>CampusConnect</strong>
            <p>University events, community, and participation.</p>
          </div>
          <nav>
            <Link to="/events">Explore Events</Link>
            {!user && (
              <Link to="/universities/apply">University Partnership</Link>
            )}
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </nav>
          <span>© {COPYRIGHT_YEAR} CampusConnect</span>
        </div>
      </footer>
    </div>
  );
}
