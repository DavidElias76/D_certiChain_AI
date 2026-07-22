import { Document, Schema, model } from "mongoose";

/**
 * Institution (tenant) model.
 * Each university/organization that issues certificates on the platform
 * is represented as an Institution.
 */

// This is for all the universities using the system 
export interface IInstitution extends Document {
  name: string;              // e.g. "KCA University"
  shortCode: string;         // e.g. "KCAU" — used in certificate numbers: CERT/2024/SU/001
  domain: string;            // e.g. "@KCAU.edu" — used to auto-assign student roles
  /** Institution's Ethereum wallet address — authorized to issue/revoke on-chain */
  walletAddress: string;
  description?: string; // a short description of the institution - the motto or the vison
  isActive: boolean;         // soft-disable without deleting records
}

const institutionSchema = new Schema<IInstitution>(
  {
    name: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      maxlength: 200,
    },
    shortCode: {
      type: String,
      required: [true, "Short code is required"],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: 2,
      maxlength: 10,
      match: [/^[A-Z0-9]+$/, "Short code must be uppercase alphanumeric only"],
    },
    domain: {
      type: String,
      required: [true, "Institution domain is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    walletAddress: {
      type: String,
      required: [true, "Institution wallet address is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^0x[a-fA-F0-9]{40}$/, "Must be a valid Ethereum address"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes
institutionSchema.index({ name: 1 });
// institutionSchema.index({ domain: 1 }); // removed the unique to prevent the double indexing
// institutionSchema.index({ walletAddress: 1 }); // rmeoved te uwnique to prevent double indexing

const Institution = model<IInstitution>("Institution", institutionSchema);

export default Institution;
