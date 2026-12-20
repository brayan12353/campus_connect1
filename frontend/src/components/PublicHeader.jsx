import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "../context/ThemeContext";
import campusLogo from "../assets/logo campus_connect.jpeg";

const dashboardRoutes = {
  STUDENT: "/student",
  EVENT_ORGANIZER: "/organizer",
  UNIVERSITY_ADMIN: "/university-admin",
  PLATFORM_ADMIN: "/platform-admin",
};

export default function PublicHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link className="public-brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark brand-logo-mark">
            <img src={campusLogo} alt="" />
          </span>
          <span>CampusConnect</span>
        </Link>

        <nav className={`public-nav ${open ? "public-nav-open" : ""}`}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/events" onClick={() => setOpen(false)}>Explore Events</NavLink>
          <a href="/#about" onClick={() => setOpen(false)}>About</a>
          <a href="/#contact" onClick={() => setOpen(false)}>Contact</a>
          <ThemeToggle />

          {user ? (
            <>
              <Link
                className="public-user-link"
                to={dashboardRoutes[user.role] || "/events"}
                onClick={() => setOpen(false)}
              >
                {user.avatarUrl ? (
                  <img className="public-avatar public-avatar-image" src={user.avatarUrl} alt="" />
                ) : (
                  <span className="public-avatar">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                )}
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.role?.replaceAll("_", " ")}</small>
                </span>
              </Link>
              <button className="btn btn-secondary" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="public-auth-actions">
              <Link
                className="staff-login-link"
                to="/login"
                onClick={() => setOpen(false)}
              >
                Administrator / Staff Login
              </Link>
              <Link className="btn btn-secondary" to="/login" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link className="btn btn-primary" to="/register" onClick={() => setOpen(false)}>
                Create Account
              </Link>
            </div>
          )}
        </nav>

        <button
          className="public-menu-button icon-button"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
