import jwt from "jsonwebtoken";
import User from "../models/user-model.js";

const deny = (res, status, message) => res.status(status).json({ code: `ERR_${status}`, message });

// Reads "Authorization: Bearer <token>", loads the user and puts it on req.user.
export const requireAuth = async (req, res, next) => {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return deny(res, 401, "Sign in to continue.");

    try {
        const { userId } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(userId);
        if (!user) return deny(res, 401, "This account no longer exists. Sign in again.");
        req.user = user;
        next();
    } catch {
        deny(res, 401, "Your session has expired. Sign in again.");
    }
};

// Use after requireAuth. Roles are the values stored on the user: student, clubAdmin, platformAdmin.
export const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) return deny(res, 403, "Your account doesn't have permission to do this.");
    next();
};

// Club admins can only act once a platform admin has approved them.
export const requireActive = (req, res, next) => {
    if (req.user.status === "pending") {
        return deny(res, 403, "Your account is waiting for approval from a platform admin.");
    }
    if (req.user.status === "rejected") return deny(res, 403, "This account was not approved.");
    next();
};
