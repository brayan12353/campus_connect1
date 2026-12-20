import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";

export default function NotFoundPage() {
  return (
    <div className="public-site">
      <PublicHeader />
      <main className="not-found-page">
        <div className="not-found-card">
          <span className="not-found-icon"><Compass size={42} /></span>
          <span className="eyebrow">404 · PAGE NOT FOUND</span>
          <h1>This page is off campus.</h1>
          <p>The page you requested does not exist or may have moved.</p>
          <div className="landing-actions">
            <Link className="btn btn-primary" to="/"> <ArrowLeft size={16} /> Back to Home</Link>
            <Link className="btn btn-secondary" to="/events">Explore Events</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
