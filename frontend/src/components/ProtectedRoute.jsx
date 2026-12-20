import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loading } from "./common";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <Loading label="Restoring your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const destinations = {
      STUDENT: "/student",
      EVENT_ORGANIZER: "/organizer",
      UNIVERSITY_ADMIN: "/university-admin",
      PLATFORM_ADMIN: "/platform-admin",
    };
    return <Navigate to={destinations[user.role] || "/events"} replace />;
  }

  return children;
}
