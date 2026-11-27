import type { AccountRole, RecipientType } from "../api";

export type Role = RecipientType; // "User" | "ClubAdmin" | "PlatformAdmin"

export interface RoleProfile {
  role: Role;
  label: string; // what the role is called in the interface
  home: string;
  greeting: (name: string) => string; // typed on the welcome screen
  summary: string;
  abilities: string[];
}

export const roles: Record<Role, RoleProfile> = {
  User: {
    role: "User",
    label: "Student",
    home: "/user",
    greeting: (name) => `Hello, ${name}!`,
    summary: "Find events from every club and get notified when new ones are posted.",
    abilities: ["Browse and search all club events", "Filter by category and date", "Get notified about new events"],
  },
  ClubAdmin: {
    role: "ClubAdmin",
    label: "Club admin",
    home: "/club-admin",
    greeting: (name) => `Hello, ${name}!`,
    summary: "Publish your club's events and reach every student on the hub.",
    abilities: ["Publish events in minutes", "Notify all students automatically", "See what other clubs are running"],
  },
  PlatformAdmin: {
    role: "PlatformAdmin",
    label: "Platform admin",
    home: "/platform-admin",
    greeting: () => "Greetings, Architect of my Existence!",
    summary: "Oversee every event on the platform in one table.",
    abilities: ["Review every event across clubs", "Search and filter the full calendar", "Keep the platform tidy"],
  },
};

export const roleList: RoleProfile[] = [roles.User, roles.ClubAdmin, roles.PlatformAdmin];

export const roleForAccount: Record<AccountRole, Role> = {
  student: "User",
  clubAdmin: "ClubAdmin",
  platformAdmin: "PlatformAdmin",
};

export const isRole = (value: unknown): value is Role =>
  value === "User" || value === "ClubAdmin" || value === "PlatformAdmin";

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

// Sample accounts created by the backend's demo seed (backend/src/seed/demoData.js).
export const DEMO_PASSWORD = "gohuskies";
export const demoAccounts: { role: Role; name: string; email: string }[] = [
  { role: "User", name: "John Doe", email: "john.doe@clubhub.example" },
  { role: "ClubAdmin", name: "Chess Club Admin", email: "chess.club@clubhub.example" },
  { role: "PlatformAdmin", name: "Platform Admin", email: "admin@clubhub.example" },
];
