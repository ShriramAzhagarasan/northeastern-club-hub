import { useState } from "react";
import { emptyFilters, hasActiveFilters, rangeError, toEventFilters, type FilterState } from "../lib/filters";
import { useEvents } from "./useEvents";

// Search text + filter state + the resulting event query, shared by every events page.
export const useEventSearch = (initialCategory = "") => {
  const [name, setName] = useState("");
  const [filters, setFilters] = useState<FilterState>({ ...emptyFilters, category: initialCategory });

  // Ignore an end date that's before the start date (the filter bar shows the error).
  const effective = rangeError(filters) ? { ...filters, end: null } : filters;
  const state = useEvents(toEventFilters(name, effective));

  const clear = () => {
    setName("");
    setFilters(emptyFilters);
  };

  return { name, setName, filters, setFilters, clear, filtered: hasActiveFilters(name, filters), state };
};
