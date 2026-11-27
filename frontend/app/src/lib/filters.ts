import type { Dayjs } from "dayjs";
import type { EventFilters } from "../api";

export interface FilterState {
  category: string; // "" = all
  start: Dayjs | null;
  end: Dayjs | null;
}

export const emptyFilters: FilterState = { category: "", start: null, end: null };

// Date pickers hold an invalid value while someone is mid-typing; only send complete dates.
const toParam = (d: Dayjs | null) => (d && d.isValid() ? d.format("YYYY-MM-DD") : undefined);

export const toEventFilters = (name: string, f: FilterState): EventFilters => ({
  name: name.trim() || undefined,
  category: f.category || undefined,
  startDate: toParam(f.start),
  endDate: toParam(f.end),
});

export const hasActiveFilters = (name: string, f: FilterState) =>
  Boolean(name.trim() || f.category || f.start || f.end);

export const rangeError = (f: FilterState) =>
  f.start?.isValid() && f.end?.isValid() && f.start.isAfter(f.end) ? "The end date is before the start date." : null;
