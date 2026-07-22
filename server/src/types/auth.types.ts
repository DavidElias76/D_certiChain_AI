
import mongoose from "mongoose"
import { JwtPayload } from "jsonwebtoken"
import type { Request } from "express"

export type UserResponseService = {
    id: mongoose.Types.ObjectId | string
    username: string,
    role: string | undefined
}

export type AuthControllerResponse = {
    message?: string
    user: UserResponseService;
}

export type UserRole = "admin" | "student" | "employer";

export type IUserRequest =  {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  wallet_address?: string;
  institutionName?: string | ""; // This let the employer logs in without the institution name
  isVerified?: boolean;
}

export type UserRequest = {
    username: string
    email?: string
    password: string
}

export interface DecodedToken extends JwtPayload {
    userId: string
    role: string
    username: string
}

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        role: string;
        username?: string;
    };
}

export type UserType = {
     _id: mongoose.Types.ObjectId | string
    username: string;
    email: string;
    role: UserRole;
    institutionName: string;
    wallet_address?: string
    isVerified?: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type UserRequestUpdate = {
    username?: string
    email?: string
    password?: string
    role?: UserRole,
    institutionName?: string;
}
