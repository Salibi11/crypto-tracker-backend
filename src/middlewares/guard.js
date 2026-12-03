import jwt from "jsonwebtoken";
import Alert from "../models/alert.js";

// AUTHENTICATION
export function guard(req, res, next) {
  try {
    const token = req.cookies?.accessToken;
    if (!token) {
      return res.status(401).json({ message: "You must Sign in first" });
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decode;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ 
        code: "TOKEN_EXPIRED",
        message: "Access token expired, please refresh" 
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        code: "INVALID_TOKEN",
        message: "Invalid token, please sign in again" 
      });
    }

    console.error("Auth Guard Error:", error);
    return res.status(500).json({ message: "Problem with Login, try again" });
  }
}

// AUTHORIZATION BY ROLE
export const isUpgraded = async (req, res, next) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized, please login first" });
    }

    if (req.user.role === "free") {
      const activeAlerts = await Alert.count({
        where: { userId: req.user.id, status: "active" },
      });

      if (activeAlerts >= 1) {
        return res.status(403).json({
          message: `The active alerts limit for ${req.user.name} is done, Upgrade to get more Alerts`,
        });
      }
      return next();
    }

    if (req.user.role === "premium") {
      return next();
    }

    return res.status(403).json({
      message: "Forbidden, your role is neither free nor premium",
    });
  } catch (error) {
    console.error("Role Check Error:", error);
    return res.status(500).json({ message: "Error during check the role" });
  }
};
