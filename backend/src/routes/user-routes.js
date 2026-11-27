import express from "express";
import {
    registerUser,
    loginUser,
    getCurrentUser,
    getUserById,
    verifyUser,
} from "../controllers/user-controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", requireAuth, getCurrentUser); // must come before /:userId
router.get("/:userId", requireAuth, getUserById);
router.put("/verify/:userId", requireAuth, requireRole("platformAdmin"), verifyUser);

export default router;
