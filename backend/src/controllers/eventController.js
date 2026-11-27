import * as eventService from "../services/eventService.js";
import * as notificationService from "../services/notificationSrvice.js";
import { setSuccess, setError } from "../utils/response-handler.js";

export const post = async (req, res) => {
    try {
        // Validate required fields
        const { name, date, location } = req.body;
        if (!name || !date || !location) {
            return setError("Missing required fields: name, date, location", res, 400);
        }

        // Create the event, owned by the signed-in club admin
        const { description, category } = req.body;
        const event = await eventService.createEvent({
            name, description, date, location, category,
            createdBy: req.user._id,
        });

        // Notify all users
        try {
            const notification = {
                recipientType: "User", // Target all users
                message: `New event is available to register: ${event.name}`,
            };
            await notificationService.createNotification(notification);
        } catch (notificationError) {
            console.error("Failed to create notification:", notificationError);
        }

        // Respond with the created event
        setSuccess(event, res);
    } catch (err) {
        if (err.name === "ValidationError" || err.name === "CastError") {
            return setError(err.message, res, 400);
        }
        console.error("Error creating event:", err);
        setError("Failed to create event", res);
    }
};
