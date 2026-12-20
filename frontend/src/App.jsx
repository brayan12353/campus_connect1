import { Route, Routes } from "react-router-dom";
import "./App.css";
import DashboardLayout from "./layouts/DashboardLayout";
import AuthLayout from "./layouts/AuthLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import PublicEventsPage from "./pages/PublicEventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import StudentRegistrationsPage from "./pages/StudentRegistrationsPage";
import {
  OrganizerDashboard,
  PlatformAdminDashboard,
  StudentDashboard,
  UniversityAdminDashboard,
} from "./pages/DashboardPages";
import {
  EventAttendeesPage,
  EventFormPage,
  OrganizerEventsPage,
} from "./pages/OrganizerEventsPages";
import {
  PlatformUsersPage,
  UniversityApprovalsPage,
  UniversityUsersPage,
} from "./pages/AdminPages";
import PlatformUniversitiesPage from "./pages/PlatformUniversitiesPage";
import LandingPage from "./pages/LandingPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import GlobalToast from "./components/GlobalToast";
import UniversityApplicationPage from "./pages/UniversityApplicationPage";
import UniversityApplicationsPage from "./pages/UniversityApplicationsPage";
import UniversityDetailsPage from "./pages/UniversityDetailsPage";
import {
  AcceptInvitationPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from "./pages/PasswordRecoveryPages";

const roleGuard = (role, element) => (
  <ProtectedRoute allowedRoles={[role]}>{element}</ProtectedRoute>
);

export default function App() {
  return (
    <>
    <GlobalToast />
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
      </Route>

      <Route path="/events" element={<PublicEventsPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/universities/apply" element={<UniversityApplicationPage />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/student" element={roleGuard("STUDENT", <StudentDashboard />)} />
        <Route path="/student/dashboard" element={roleGuard("STUDENT", <StudentDashboard />)} />
        <Route path="/student/registrations" element={roleGuard("STUDENT", <StudentRegistrationsPage />)} />
        <Route path="/student/history" element={roleGuard("STUDENT", <StudentRegistrationsPage />)} />

        <Route path="/organizer" element={roleGuard("EVENT_ORGANIZER", <OrganizerDashboard />)} />
        <Route path="/organizer/dashboard" element={roleGuard("EVENT_ORGANIZER", <OrganizerDashboard />)} />
        <Route path="/organizer/events" element={roleGuard("EVENT_ORGANIZER", <OrganizerEventsPage />)} />
        <Route path="/organizer/events/create" element={roleGuard("EVENT_ORGANIZER", <EventFormPage />)} />
        <Route path="/organizer/events/:id/edit" element={roleGuard("EVENT_ORGANIZER", <EventFormPage />)} />
        <Route path="/organizer/events/:id/attendees" element={roleGuard("EVENT_ORGANIZER", <EventAttendeesPage />)} />

        <Route path="/university-admin" element={roleGuard("UNIVERSITY_ADMIN", <UniversityAdminDashboard />)} />
        <Route path="/university-admin/dashboard" element={roleGuard("UNIVERSITY_ADMIN", <UniversityAdminDashboard />)} />
        <Route path="/university-admin/events" element={roleGuard("UNIVERSITY_ADMIN", <UniversityAdminDashboard />)} />
        <Route path="/university-admin/approvals" element={roleGuard("UNIVERSITY_ADMIN", <UniversityApprovalsPage />)} />
        <Route path="/university-admin/users" element={roleGuard("UNIVERSITY_ADMIN", <UniversityUsersPage />)} />

        <Route path="/platform-admin" element={roleGuard("PLATFORM_ADMIN", <PlatformAdminDashboard />)} />
        <Route path="/platform-admin/dashboard" element={roleGuard("PLATFORM_ADMIN", <PlatformAdminDashboard />)} />
        <Route path="/platform-admin/users" element={roleGuard("PLATFORM_ADMIN", <PlatformUsersPage />)} />
        <Route path="/platform-admin/universities" element={roleGuard("PLATFORM_ADMIN", <PlatformUniversitiesPage />)} />
        <Route path="/platform-admin/universities/:id" element={roleGuard("PLATFORM_ADMIN", <UniversityDetailsPage />)} />
        <Route
          path="/platform-admin/university-applications"
          element={roleGuard("PLATFORM_ADMIN", <UniversityApplicationsPage />)}
        />
      </Route>

      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </>
  );
}
