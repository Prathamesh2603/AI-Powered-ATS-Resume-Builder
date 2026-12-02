// External Module
import { check } from "express-validator";

// Local Module
import validateRequest from "../middleware/validateRequest.js";
import User from "../model/User.js";
import generateToken from "../utils/generateToken.js";

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.Cookie_SECURE === "true",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
};

// Remove password information from API responses.
const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
});

// Registration Handler
export const postRegister = [
  check("name")
  .trim()
  .isLength({min: 2, max: 80})
  .withMessage("Name should contain 2-80 characters.")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("Name should start with alphabets and can contain 1 special character."),

  check("email")
  .trim()
  .isEmail()
  .withMessage("Please enter a valid email address.")
  .normalizeEmail()
  .toLowerCase(),

  check("password")
  .trim()
  .isLength({min: 2, max: 72})
  .withMessage("Password should contain 2-72 characters.")
  .matches(/[A-Z]/)
  .withMessage("Password should contain atleast 1 capital letter.")
  .matches(/[a-z]/)
  .withMessage("Password should contain atleast 1 small letter.")
  .matches(/[0-9]/)
  .withMessage("Password should contain atleast 1 number.")
  .matches(/[!@#$]/)
  .withMessage("Password should contain atleast 1 of these !, @, #, $ special character."),

  validateRequest,

  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;

      // Checking if user is already registered.
      const existingUser = await User.findOne({email});

      // if the user exist return response.
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists."
        });
      }

      // If it is new user.
      const user = await User.create({
        name,
        email,
        passwordHash: password
      });

      const token = generateToken(user._id);

      res.cookie("token", token, cookieOptions);

      return res.status(201).json({
        success: true,
        message: "Account created successfully.",
        user: formatUser(user)
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists."
        });
      }
      next(error);
    }
  }
];

// Login
export const postLogin = [
  check("email")
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage("Please enter valid email address."),

  check("password")
  .isString()
  .notEmpty()
  .withMessage("Password is required."),

  validateRequest,

  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      // Find user in db using email.
      const user = await User.findOne({email}).select("+passwordHash");

      // If user is not found.
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password."
        });
      }

      // comparing password if user is found.
      const isPasswordValid = await user.comparePassword(password);

      // if password is not valid
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password."
        });
      }

      const token = generateToken(user._id);
      res.cookie("token", token, cookieOptions);

      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: formatUser(user)
      });
    } catch (error) {
      next(error);
    }
  }
];

// Logout
export const postLogout = (req, res, next) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.Cookie_SECURE === "true",
    sameSite: "lax",
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful"
  });
}

// Get current user
export const getCurrentUser = (req, res, next) => {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user)
  });
}