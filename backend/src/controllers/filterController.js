import * as filterService from "../services/filterService.js";

export const searchEvents = async (req, res) => {
  try {
    const filters = {
      name: req.query.name,
      category: req.query.category,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      createdBy: req.query.createdBy,
    };

    const events = await filterService.searchEvents(filters);

    res.status(200).json(events);
  } catch (err) {
    if (err instanceof filterService.FilterValidationError) {
      return res.status(400).json({ code: "ERR_400", message: err.message });
    }
    console.error("Error fetching events:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


