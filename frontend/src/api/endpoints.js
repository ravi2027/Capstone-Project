import axiosClient from "./axiosClient";

export const authApi = {
  register: (payload) => axiosClient.post("/auth/register", payload).then((r) => r.data),
  login: (payload) => axiosClient.post("/auth/login", payload).then((r) => r.data),
};

export const eventsApi = {
  getPublished: (params = {}) =>
    axiosClient.get("/events", { params }).then((r) => r.data),
  getManaged: () => axiosClient.get("/events/manage").then((r) => r.data),
  getById: (id) => axiosClient.get(`/events/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post("/events", payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/events/${id}`, payload).then((r) => r.data),
  publish: (id) => axiosClient.patch(`/events/${id}/publish`).then((r) => r.data),
  cancel: (id) => axiosClient.patch(`/events/${id}/cancel`).then((r) => r.data),
  getParticipants: (id) =>
    axiosClient.get(`/events/${id}/participants`).then((r) => r.data),
};

export const bookingsApi = {
  create: (eventId) => axiosClient.post("/bookings", { eventId }).then((r) => r.data),
  cancel: (bookingId) =>
    axiosClient.patch(`/bookings/${bookingId}/cancel`).then((r) => r.data),
  getMyBookings: () => axiosClient.get("/bookings/my").then((r) => r.data),
};

export const reportsApi = {
  getSummary: () => axiosClient.get("/reports/summary").then((r) => r.data),
};

export const usersApi = {
  getAll: () => axiosClient.get("/users").then((r) => r.data),
  updateRole: (id, role) =>
    axiosClient.patch(`/users/${id}/role`, { role }).then((r) => r.data),
  updateStatus: (id, isActive) =>
    axiosClient.patch(`/users/${id}/status`, { isActive }).then((r) => r.data),
};
