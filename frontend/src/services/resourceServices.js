import api from "./api";

export const universityService = {
  list: () => api.get("/api/universities"),
  get: (id) => api.get(`/api/universities/${id}`),
  create: (data) => api.post("/api/universities", data),
  update: (id, data) => api.patch(`/api/universities/${id}`, data),
  remove: (id) => api.delete(`/api/universities/${id}`),
};

export const universityApplicationService = {
  submit: (data) =>
    api.post("/api/v1/university-applications/apply", data),
  list: (params) =>
    api.get("/api/v1/university-applications", { params }),
  get: (id) =>
    api.get(`/api/v1/university-applications/${id}`),
  approve: (id) =>
    api.patch(`/api/v1/university-applications/${id}/approve`),
  reject: (id, rejectionReason) =>
    api.patch(`/api/v1/university-applications/${id}/reject`, {
      rejectionReason,
    }),
};

export const eventService = {
  list: (params) => api.get("/api/v1/events", { params }),
  get: (id) => api.get(`/api/v1/events/${id}`),
  create: (data) => api.post("/api/v1/events", data),
  update: (id, data) => api.patch(`/api/v1/events/${id}`, data),
  submit: (id) => api.post(`/api/v1/events/${id}/submit`),
  pending: () => api.get("/api/v1/events/pending"),
  review: (id, data) => api.patch(`/api/v1/events/${id}/review`, data),
  publish: (id) => api.post(`/api/v1/events/${id}/publish`),
  cancel: (id) => api.patch(`/api/v1/events/${id}/cancel`),
  remove: (id) => api.delete(`/api/v1/events/${id}`),
};

export const registrationService = {
  register: (eventId) => api.post(`/api/v1/events/${eventId}/register`),
  cancel: (eventId) => api.delete(`/api/v1/events/${eventId}/register`),
  mine: (params) => api.get("/api/v1/registrations/me", { params }),
  attendees: (eventId, params) =>
    api.get(`/api/v1/events/${eventId}/registrations`, { params }),
  attendance: (eventId, registrationId, data) =>
    api.patch(
      `/api/v1/events/${eventId}/registrations/${registrationId}/attendance`,
      data
    ),
  statistics: (eventId) =>
    api.get(`/api/v1/events/${eventId}/registrations/stats`),
};

export const userService = {
  list: (params) => api.get("/api/v1/users", { params }),
  createUniversityAdmin: (data) =>
    api.post("/api/v1/users/university-admins", data),
  createEventOrganizer: (data) =>
    api.post("/api/v1/users/event-organizers", data),
  setStatus: (id, status) =>
    api.patch(`/api/v1/users/${id}/status`, { status }),
  resendInvitation: (id) =>
    api.post(`/api/v1/users/${id}/resend-invitation`),
  universityDirectory: (universityId, params) =>
    api.get(`/api/v1/users/university/${universityId}`, { params }),
};
