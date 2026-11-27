import eventRouter from "./eventRoutes.js";
import RSVPRouter from "./RSVPRoutes.js";
import filterRouter from "./filterRoutes.js";
import userRouter from "./user-routes.js";
import notificationRouter from "./notificationRoutes.js";
//initializes and configures application routes
const initializeRoutes = (app) => {
    app.use('/api/users', userRouter); // register, login, profile, verify
    app.use('/api/events', eventRouter); // create event (also notifies users)
    app.use('/api/notifications', notificationRouter);
    app.use('/api/user/rsvp', RSVPRouter);
    app.use("/api/filters", filterRouter); // Register filter routes
}
export default initializeRoutes;
