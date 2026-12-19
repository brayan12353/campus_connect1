import { Outlet } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <aside className="auth-showcase">
        <div className="brand brand-light">
          <div className="brand-mark"><GraduationCap size={22} /></div>
          <span>CampusConnect</span>
        </div>
        <div className="auth-showcase-copy">
          <span className="eyebrow">UNIVERSITY EVENT PLATFORM</span>
          <h1>Connect. Discover. Participate.</h1>
          <p>
            One campus community for events, registrations, and university activity.
          </p>
        </div>
        <div className="auth-orbit" />
      </aside>
      <main className="auth-form-area">
        <Outlet />
      </main>
    </div>
  );
}
