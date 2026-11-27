import {
  registerUserService,
  loginUserService,
  getUserByIdService,
  verifyUserService,
  issueToken,
  toPublicUser,
  UserInputError,
} from "../services/user-service.js";

const message = (error, fallback) => (error instanceof UserInputError ? error.message : fallback);

// Creates the account and signs the person in straight away (same shape as login).
export const registerUser = async (req, res) => {
  try {
      const user = await registerUserService(req.body);
      res.status(201).json({ token: issueToken({ _id: user.userId, role: user.role }), userId: user.userId, role: user.role, user });
  } catch (error) {
      if (!(error instanceof UserInputError)) console.error("Register failed:", error);
      res.status(400).json({ error: message(error, "We couldn't create your account. Try again.") });
  }
};

export const loginUser = async (req, res) => {
  try {
      const result = await loginUserService(req.body); // { token, userId, role, user }
      res.status(200).json(result);
  } catch (error) {
      if (!(error instanceof UserInputError)) console.error("Login failed:", error);
      res.status(401).json({ error: message(error, "We couldn't sign you in. Try again.") });
  }
};

// The signed-in user (requireAuth has already loaded it)
export const getCurrentUser = (req, res) => res.status(200).json(toPublicUser(req.user));

export const getUserById = async (req, res) => {
  try {
      const user = await getUserByIdService(req.params.userId);
      res.status(200).json(user);
  } catch (error) {
      res.status(404).json({ error: error.message });
  }
};

export const verifyUser = async (req, res) => {
  try {
      const user = await verifyUserService(req.params.userId, req.body.status);
      res.status(200).json(user);
  } catch (error) {
      res.status(400).json({ error: error.message });
  }
};
