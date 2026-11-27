import Event from "../models/Event.js";

// Error type for invalid filter input, so the controller can answer 400 instead of 500
export class FilterValidationError extends Error {}

// Escape regex metacharacters so user search text is matched literally
// (otherwise typing "(" in the search box makes MongoDB reject the query)
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseDate = (value, label) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new FilterValidationError(`Invalid ${label}: ${value}`);
  }
  return date;
};

export const searchEvents = async (filters) => {
  const query = {};

  // Add filters dynamically
  if (filters.name) {
    query.name = { $regex: escapeRegex(filters.name), $options: "i" }; // Case-insensitive search
  }
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.createdBy) {
    query.createdBy = filters.createdBy;
  }

  // Either bound may be given on its own
  if (filters.startDate || filters.endDate) {
    query.date = {};
    if (filters.startDate) {
      query.date.$gte = parseDate(filters.startDate, "startDate");
    }
    if (filters.endDate) {
      const end = parseDate(filters.endDate, "endDate");
      // A plain YYYY-MM-DD end date should include events later that same day
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.endDate)) {
        end.setUTCHours(23, 59, 59, 999);
      }
      query.date.$lte = end;
    }
    if (query.date.$gte && query.date.$lte && query.date.$gte > query.date.$lte) {
      throw new FilterValidationError("Start date cannot be greater than end date.");
    }
  }

  // Execute the query with sorting
  return Event.find(query).sort({ date: 1 }); // Sort by date ascending
};
