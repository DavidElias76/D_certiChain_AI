import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { DecodedToken, AuthenticatedRequest } from "../types/auth.types";

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: "No token provided. Please log in." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as DecodedToken;

    req.user = {
      id: decoded.userId,
      role: decoded.role,
      username: decoded.username,
    };

    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
};