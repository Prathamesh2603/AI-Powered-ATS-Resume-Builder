// External Module
import jwt from "jsonwebtoken";

// Local Module
import User from "../model/User.js";

const protect = async (req, res, next) => {
  try {
    // Fetching token from cookie and storing it in token var.
    const token = req.cookies.token;

    // If token is undefined.
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated. Please login."
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists."
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token."
    });
  }
};

export default protect;