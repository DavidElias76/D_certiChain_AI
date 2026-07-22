import { Document, Schema, model } from "mongoose";

export type UserRole = "admin" | "student" | "employer" | "systemAdmin";

// The connect to wallet will be implemented - to allow the user to connect to the wallet and get into the system 

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  wallet_address?: string;
  institutionId?: Schema.Types.ObjectId;
  institutionName?: string;
  isVerified: boolean;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, "Full name is required"],
      minlength: 2,
      maxlength: 80,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "student", "employer", "systemAdmin"], // the system admin will create the institution
      default: "student",
      required: true,
    },
    wallet_address: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      match: [/^0x[a-fA-F0-9]{40}$/, "Must be a valid Ethereum wallet address"],
    },
    institutionId: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      sparse: true,
    },
    institutionName: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes
// userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ institutionId: 1, role: 1 });

const User = model<IUser>("User", userSchema);

export default User;
