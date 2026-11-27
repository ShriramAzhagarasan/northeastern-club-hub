import User from "../models/user-model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Errors whose message is safe to show to the person using the app
export class UserInputError extends Error {}

// Never send the password hash back to clients
export const toPublicUser = (user) => {
    const { passwordHash, __v, ...rest } = user.toObject();
    return { userId: user._id, ...rest };
};

const normaliseEmail = (email) => String(email ?? "").trim().toLowerCase();

// Anyone can sign up as a student or ask to be a club admin; platform admins are never self-registered.
const SELF_SERVICE_ROLES = ["student", "clubAdmin"];

export const registerUserService = async (userData) => {
    const email = normaliseEmail(userData.email);
    const name = String(userData.name ?? userData.username ?? "").trim(); // API spec calls this field "username"
    const role = userData.role ?? "student";

    if (!name) throw new UserInputError("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new UserInputError("Enter a valid email address.");
    if (!userData.password || String(userData.password).length < 8) {
        throw new UserInputError("Choose a password with at least 8 characters.");
    }
    if (!SELF_SERVICE_ROLES.includes(role)) throw new UserInputError("You can sign up as a student or a club admin.");
    if (await User.exists({ email })) throw new UserInputError("An account with this email already exists. Sign in instead.");

    const user = new User({
        email,
        name,
        passwordHash: await bcrypt.hash(String(userData.password), 10),
        role,
        status: role === "clubAdmin" ? "pending" : "active",
    });
    return toPublicUser(await user.save());
};

export const issueToken = (user) =>
    jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });

export const loginUserService = async (loginData) => {
    const user = await User.findOne({ email: normaliseEmail(loginData.email) });
    // Same message either way, so the form doesn't reveal which emails have accounts
    const ok = user && (await bcrypt.compare(String(loginData.password ?? ""), user.passwordHash));
    if (!ok) throw new UserInputError("That email and password don't match an account.");
    if (user.status === "rejected") throw new UserInputError("This account was not approved.");

    return { token: issueToken(user), userId: user._id, role: user.role, user: toPublicUser(user) };
};

export const getUserByIdService = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");
    return toPublicUser(user);
};

export const verifyUserService = async (userId, status) => {
    const user = await User.findByIdAndUpdate(userId, { status, updatedAt: Date.now() }, { new: true, runValidators: true });
    if (!user) throw new Error("User not found");
    return toPublicUser(user);
};
