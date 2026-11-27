import axios from "axios";

export const API_BASE: string = import.meta.env.VITE_API_URL ?? "http://localhost:3002";

const api = axios.create({ baseURL: API_BASE });

export interface ClubEvent {
  _id: string;
  name: string;
  description: string;
  date: string;
  location: string;
  category?: string;
  createdBy?: string;
  event_image?: string;
}

export interface AppNotification {
  _id: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  recipientType: string;
}

export type RecipientType = "User" | "ClubAdmin" | "PlatformAdmin";

// Roles as the backend stores them on a user
export type AccountRole = "student" | "clubAdmin" | "platformAdmin";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  role: AccountRole;
  status: "active" | "pending" | "rejected";
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface EventFilters {
  name?: string;
  category?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
}

export interface NewEvent {
  name: string;
  description: string;
  date: string; // ISO date-time
  location: string;
  category: string;
}

// Every request after sign-in carries the session token.
export const setAuthToken = (token: string | null) => {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
};

// Lets the session end itself when the server says the token is no longer valid.
export const onUnauthorized = (handler: () => void) => {
  const id = api.interceptors.response.use(undefined, (err) => {
    if (axios.isAxiosError(err) && err.response?.status === 401) handler();
    return Promise.reject(err);
  });
  return () => api.interceptors.response.eject(id);
};

export const signInRequest = async (email: string, password: string) =>
  (await api.post<AuthResponse>("/api/users/login", { email, password })).data;

export const signUpRequest = async (name: string, email: string, password: string) =>
  (await api.post<AuthResponse>("/api/users/register", { name, email, password, role: "student" })).data;

export const getCurrentUser = async () => (await api.get<AuthUser>("/api/users/me")).data;

// Drop empty values so the backend doesn't receive name="" etc.
const clean = (params: object) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));

export const searchEvents = async (filters: EventFilters = {}) =>
  (await api.get<ClubEvent[]>("/api/filters", { params: clean(filters) })).data;

export const getNotifications = async (recipientType: RecipientType, recipientId?: string) =>
  (await api.get<AppNotification[]>("/api/notifications", { params: clean({ recipientType, recipientId }) }))
    .data;

export const markNotificationRead = async (id: string) => {
  await api.patch(`/api/notifications/${id}`);
};

export const createEvent = async (event: NewEvent) =>
  (await api.post<{ success: boolean; data: ClubEvent }>("/api/events", event)).data.data;

export const getRegisteredEvents = async (userId: string) =>
  (await api.get<ClubEvent[]>("/api/registered-events", { params: { userId } })).data;

// Turn any request failure into a sentence that tells the user what to do next.
export const describeError = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return `Can't reach the Club Hub server at ${API_BASE}. Check that the backend is running, then try again.`;
    }
    const data = err.response.data as { message?: string; error?: string } | undefined;
    return data?.message ?? data?.error ?? `The server responded with an error (${err.response.status}).`;
  }
  return "Something unexpected went wrong. Try again.";
};
