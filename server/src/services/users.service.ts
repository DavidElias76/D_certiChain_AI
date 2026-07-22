import User  from "../models/users.model"
import type { UserRole } from "../models/users.model"
import type { CustomError } from "../types/error.types"
import bcrypt from "bcrypt"
import type { UserType, UserRequestUpdate } from "../types/auth.types"


export const getUsersService = async (): Promise<UserType[]> => {
    try {
        return await User.find().select("-password").lean<UserType[]>();
    } catch (error) {
        console.error("Error getting the users", error);
        throw error;
    }
}

export const getUserByIdService = async ( id: string ): Promise<UserType> => {
    try {
         const getUser = await User.findById(id)
            .select("-password")
            .select("-wallet_address")
            .lean<UserType>();

        if (!getUser) {
            const error = new Error("User not found") as CustomError
            error.statusCode = 404;
            throw error;
        }
        return getUser;
    } catch (error) {
        console.error("Error getting the user with id", error)
        throw error;
    }
}

// after adding the user the user is going enter the system and connect to the metamask wallet
export const addUsersService = async (
    username: string, 
    email: string, 
    password: string, 
    role: UserRole, 
    institutionName: string | undefined
) => {
    try {
        const existingUser = await User.findOne({ email })
        if(existingUser) {
            const error = new Error("User already exists") as CustomError
            error.statusCode = 409;
            throw error;
        }
        const salt: string = await bcrypt.genSalt(10);
        const hashedPassword: string = await bcrypt.hash(password, salt);

         const newUser = await User.create({
            username, email, password: hashedPassword, role, institutionName
        });

        const user = {
            id: newUser._id,
            username: newUser.username,
            role: newUser.role
        }

        if(!user) {
            const error = new Error("User not added") as CustomError
            error.statusCode = 404;
            throw error;
        }

         return { user };
    } catch (error) {
        console.error('Error adding user', error);
        throw error;
    }
}

export const updateUsersService = async (
    id: string,
    updateObject: Partial<UserRequestUpdate>
) => {
    try {
        if(updateObject.password) {
            const salt = await bcrypt.genSalt(10);
            updateObject.password = await bcrypt.hash(updateObject.password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: updateObject }, 
            { new: true, runValidators: true }
        ).select("-password")

        if (!updatedUser) {
            const error = new Error("User not found") as CustomError
            error.statusCode = 404;
            throw error;
        }
        return;
    } catch (error) {
        console.error("Error updating the user", error);
        throw error;
    }
}

export const deleteUserService = async (id: string) => {
    try {
         const deletedUser = await User.findByIdAndDelete(id);
        if(!deletedUser) {
            const error = new Error("Error deleting the user") as CustomError
            error.statusCode = 404;
            throw error;
        }
        return;
    } catch (error) {
        console.error("Error deleting the user", error);
        throw error;
    }
}