
import type { Request, Response} from "express"
import type { UserType, IUserRequest, UserRequestUpdate } from "../types/auth.types";
import type { CustomError } from "../types/error.types";
import { getUsersService, getUserByIdService, addUsersService, updateUsersService, deleteUserService } from "../services/users.service";

// implement caching that will get all the user and we will update the value of the user and everything from it
// learn about caching - using reddis
export const getUsersController = async (
    req: Request<{}, unknown, UserType, {}>, 
    res: Response<UserType[] | {error: string}>
) => {
    try {
        const users = await getUsersService();
        return res.status(200).json(users)
    } catch (err) {
        const error = err as CustomError
        console.error("Error getting the users", error)
        res.status(500).json({ error: error.message })
    }
}

export const getUserByIdController = async (
    req: Request<{ id: string }>,
    res: Response<{ message: string; user: UserType } | { error: string }>
) => {
    try {
        const { id } = req.params;
        const user = await getUserByIdService(id);
        return res.status(200).json({
            message: "success",
            user 
        })
    } catch (err) {
        const error = err as CustomError
        return res.status(error.statusCode || 500).json({ error: error.message })
    }
}

// This controller needs to be checked and runned to see if it runs properly
export const addUsersController = async (
    req: Request<{}, unknown, IUserRequest, {}>,
    res: Response<{ message: string} | { error: string}>
) => {
    try {
        const { username, email, password, role, institutionName } = req.body;
        
        // 1. Basic presence check
        if(!username || !email || !password || !role) {
            return res.status(400).json({ error: "Fill all fields" })
        }

        // 2. Fix the role mismatch: Use "employer" instead of "verifier"
        const validRoles = ["student", "employer", "admin", "systemAdmin"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({
                error: "Invalid role. Must be student, employer, or admin"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: "Please provide a valid email address" });
        }

        if (role === "student" && !institutionName) {
            return res.status(400).json({ error: "Institution name is required for students" });
        }

        const { user } = await addUsersService(
            username.trim(), 
            email.trim(), 
            password, 
            role, // Cast to UserRole
            institutionName?.trim()
        );

        if(!user) {
            return res.status(500).json({ message: "Failed to create user" });
        }

        return res.status(200).json({ message: "User added successfully"});

    } catch (err) {
        const error = err as CustomError;
        if (error.code === 11000) {
            return res.status(409).json({ error: "User with this email already exists" });
        }
        return res.status(error.statusCode || 500).json({ error: error.message });
    }
}

export const updateUsersController = async (
    req: Request<{ id: string}, unknown, Partial<UserRequestUpdate>, {}>,
    res: Response<{ message: string} | { error: string }>
) => {
    try {
        const { id } = req.params;
        if(Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: "No data provided for update" })
        }
        const { username, email, password, role, institutionName } = req.body;
        const userUpdate = {
            ...(username && { username }),
            ...(email && { email }),
            ...(password && { password}),
            ...(role && { role }),
            ...(institutionName && { institutionName})
        }

        await updateUsersService(id, userUpdate)

        return res.status(200).json({ message: "User updated successsfully"})
    } catch (err) {
        const error = err as CustomError
        return res.status(error.statusCode || 500).json({ error: error.message})
    }
}

export const deleteUserController = async (
    req: Request<{ id: string }>,
    res: Response<{ message: string} | { error: string }>
) => {
    try {
        const { id } = req.params;
        await deleteUserService(id);
        return res.status(200).json({ message: "User deleted successfully"})
    } catch (err) {
        const error = err as CustomError
        return res.status(error.statusCode || 500).json({ error: error.message})
    }
}
