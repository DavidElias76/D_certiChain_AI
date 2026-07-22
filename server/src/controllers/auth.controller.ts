import type { Request, Response } from "express";
import type { AuthControllerResponse, UserRequest, IUserRequest, AuthenticatedRequest } from "../types/auth.types";
import type { CustomError } from "../types/error.types";
import { signInService, signUpService, updateWalletService} from "../services/auth.service";

const TOKEN_EXPIRY_SECONDS = 7 * 24 * 60 * 60; // 7 days

export const signInController = async (
    req: Request<{}, unknown, UserRequest, {}>, 
    res: Response<AuthControllerResponse | { message: string} | { error: string }>
) => {
    try {
        const { email, password} = req.body;

         if(!email || !password) {
            return res.status(400).json({ message: "email and password are required!"});
         }
         
        const { user, token} = await signInService(email, password);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV as string === "production",
            sameSite: "lax",        // allow cookies on cross-origin navigations from the client
            maxAge: TOKEN_EXPIRY_SECONDS * 1000,
            path: "/",
        });

        // add a type for this user object - This will need to be changes absed on the system admin - use the if else statement to check the role
        res.status(200).json({
            message: "User signed in successfully",
            user: {
                id: user.id.toString(), 
                username: user.username, // This will be changed after the security issue
                role: user.role
            }
        })

    } catch (error) {
        const err: CustomError = error as CustomError
        res.status(err.statusCode || 500).json({ error: err.message })
    }
}

export const signUpController = async (
    req: Request<{}, unknown, IUserRequest, {}>,
    res: Response<AuthControllerResponse | { message: string} | { error: string }>
) => {
    try {
        const { username, email, password, role, institutionName } = req.body;

         if (!username || !email || !password || !institutionName) {
            return res.status(400).json({ message: "Fill out all the fields" });
        }

        let emailError: string = "";

        // This will need to be updated by changing users.model.tsx structure when using the mongodb atlas
        if (role === "student") {
            if (!/^student\.\d+@students\.[\w.-]+\.ac\.ke$/.test(email)) {
            emailError = "Student email must follow: student.number@students.yourinstitution.ac.ke";
            }
        } 
        else if (role === "admin") {
            if (!/^admin@[\w.-]+\.ac\.ke$/.test(email)) {
            emailError = "Admin email must follow: admin@yourinstitution.ac.ke";
            }
        } 
        else if (role === "employer") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
            emailError = "Please provide a valid email address";
            }
        } 
        else {
            return res.status(400).json({ message: "Invalid role" });
        }

        if (emailError) {
            return res.status(400).json({ message: emailError });
        }

        // Additional check for students - checks if the student and the institutionName is present
        if (role === "student" && !institutionName) {
            return res.status(400).json({ message: "Institution name is required for students" });
        }

        const { user, token } = await signUpService(
            username, 
            email, 
            password,  
            institutionName
        );

         res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV as string === "production",
            sameSite: "lax",
            maxAge: TOKEN_EXPIRY_SECONDS * 1000,
            path: "/",
        });

        res.status(201).json({
            message: "User added successfully",
            user: {
                id: user.id.toString(),
                username: user.username,
                role: user.role
            }
        })

    } catch (error) {
        const err = error as CustomError;
        res.status(err.statusCode || 500).json({ error: err.message})
    }
}

// This need to be tested with the real wallet address - This will be added when the sepolia and a connect button
export const updateWalletController = async (
    req: Request<{ id: string }, unknown, { wallet_address: string}, {}>,
    res: Response<{ message: string} | { error: string}>
) => {
    try {
        const { wallet_address } = req.body;
        const userId = req.user?.id;
        
        if (!wallet_address) {
            return res.status(400).json({
                error: "Wallet address required."
            });
        }
        
        if (!userId) {
            return res.status(401).json({
                error: "Unauthorized."
            });
        }
        
        await updateWalletService(wallet_address, userId);
        
        return res.status(200).json({
            message: "Wallet address updated successfully."
        });

    } catch (error) {
        const err = error as CustomError;
        return res.status(err.statusCode || 500).json({ error: err.message });
    }
};

// verify token - the isVerfied value will be sent to true and proceed with the login
export const verifyController = (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json({
    authenticated: true,
    message: "User Authenticated",
    user: {
        id: req.user?.id,
        username: req.user?.username,
        role: req.user?.role
    }
});
}

export const signOutController = (req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.status(200).json({ message: "Logged out successfully" });
};