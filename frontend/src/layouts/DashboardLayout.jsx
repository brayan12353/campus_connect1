import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Users,
  Building2,
  CalendarPlus,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const roleNavigation = {
  STUDENT: [
    ["/student/dashboard", LayoutDashboard, "Overview"],
    ["/events", CalendarDays, "Explore Events"],
    ["/student/registrations", ClipboardCheck, "My Registrations"],
  ],
  EVENT_ORGANIZER: [
    ["/organizer/dashboard", LayoutDashboard, "Overview"],
    ["/organizer/events", CalendarDays, "My Events"],
    ["/organizer/events/create", CalendarPlus, "Create Event"],
  ],
  UNIVERSITY_ADMIN: [
    ["/university-admin/dashboard", LayoutDashboard, "Overview"],
    ["/university-admin/approvals", ClipboardCheck, "Pending Approvals"],
    ["/university-admin/users", Users, "Users"],
  ],
  PLATFORM_ADMIN: [
    ["/platform-admin/dashboard", LayoutDashboard, "Overview"],
    ["/platform-admin/universities", Building2, "Universities"],
    ["/platform-admin/users", Users, "Users"],
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = roleNavigation[user?.role] || [];
  const universityName =
    typeof user?.universityId === "object"
      ? user.universityId.name
      : null;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${drawerOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={22} /></div>
          <span>CampusConnect</span>
          <button className="icon-button drawer-close" onClick={() => setDrawerOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(([path, Icon, label]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-profile">
          <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
          <div className="profile-copy">
            <strong>{user?.name}</strong>
            <span>{user?.role?.replaceAll("_", " ")}</span>
          </div>
          <button className="icon-button" onClick={handleLogout} title="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {drawerOpen && <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setDrawerOpen(true)}>
            <Menu size={22} />
          </button>
          <button className="topbar-search" onClick={() => navigate("/events")}>
            <Search size={18} />
            <span>Search CampusConnect</span>
          </button>
          <div className="topbar-actions">
            <button className="icon-button" title="Notifications"><Bell size={19} /></button>
            <div className="topbar-profile">
              <div className="avatar avatar-small">{user?.name?.charAt(0)?.toUpperCase()}</div>
              <div>
                <strong>{user?.name}</strong>
                <span>{universityName || user?.role?.replaceAll("_", " ")}</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
