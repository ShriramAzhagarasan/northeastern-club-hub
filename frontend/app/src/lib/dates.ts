import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const stubParts = (iso: string) => {
  const d = dayjs(iso);
  return { month: d.format("MMM"), day: d.format("D"), weekday: d.format("ddd") };
};

// "Sat 5 Dec, 6:00 PM"
export const whenLabel = (iso: string) => dayjs(iso).format("ddd D MMM, h:mm A");

// "Saturday 5 December 2026"
export const longDate = (iso: string) => dayjs(iso).format("dddd D MMMM YYYY");

export const timeAgo = (iso: string) => dayjs(iso).fromNow();

export const isPast = (iso: string) => dayjs(iso).isBefore(dayjs());

export const greetingForNow = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};
