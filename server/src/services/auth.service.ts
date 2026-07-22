import User from "../models/users.model"
import type { CustomError } from "../types/error.types"
import type { UserResponseService, IUserRequest } from "../types/auth.types"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

// sign in the user
export const signInService = async (email: string, password: string) => {
    try {
        const existingUser = await User.findOne({ email }).select("+password")

        if (!existingUser) {
            const error = new Error('User doesnot exist') as CustomError
            error.statusCode = 404;
            throw error
        } else {
            existingUser.isVerified = true ; // set the value of isVerified to true is the existing user exists
        }

         const isValidPassword: boolean = await bcrypt.compare(password, existingUser.password)

        if(!isValidPassword) {
            const error = new Error("invalid password, try again!") as CustomError
            error.statusCode = 401;
            throw error;
        }

        const token: string = jwt.sign(
            { userId: existingUser._id, role: existingUser.role, username: existingUser.username },
            process.env.JWT_SECRET_KEY as string,
            { expiresIn: "1d" as jwt.SignOptions["expiresIn"] }
        )

        const user: UserResponseService = {
            id: existingUser._id,
            username: existingUser.username,
            role: existingUser.role
        }

        return { user, token }

    } catch (error) {
        console.error("Error signing in the user", error)
        throw error
    }
}

export const signUpService = async (
    username: string,
    email: string,
    password: string,
    institutionName: string,
    wallet_address?: string
) => {
    try {
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        }).select("+password");

        if (existingUser) {
            const error = new Error(
                existingUser.email === email
                    ? "Email already exists"
                    : "Username already taken"
            ) as CustomError;
            error.statusCode = 409;
            throw error;
        }

        const salt: string = await bcrypt.genSalt(10);
        const hashedPassword: string = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            email,
            password: hashedPassword.trim(),
            role: "student",
            institutionName,
            ...(wallet_address && { wallet_address })
        });

        const token: string = jwt.sign(
            { userId: newUser._id, role: newUser.role, username: newUser.username },
            process.env.JWT_SECRET_KEY as string,
            { expiresIn: "1d" }
        );

        return {
            token,
            user: {
                id: newUser._id,
                username: newUser.username,
                role: newUser.role
            }
        };

    } catch (error) {
        console.error("Error signing up the user", error);
        throw error;
    }
};

// update the wallet address when the user logs in and clicks the connect button 
export const updateWalletService = async (wallet_address: string, id: string) =>  {
    try {

        if (!wallet_address) {
            const error = new Error("User not found") as CustomError
            error.statusCode = 404
            throw error
        }

        await User.findByIdAndUpdate(
            id,
            { wallet_address },
            { new: true, runValidators: true }
        )
        return;

    } catch (error) {
        console.error("Error getting the wallet address", error);
        throw error;
    }
}