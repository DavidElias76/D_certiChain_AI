import { Document, Schema, Types, model } from "mongoose";

export type VerifierType = "student" | "employer" | "public";
export type VerificationResult = "verified" | "invalid" | "revoked";

export interface IVerificationLog extends Document {
  certificate?: Types.ObjectId;
  verifier?: Types.ObjectId;
  verifierEmail?: string;
  verifierType: VerifierType;
  submittedHash: string;
  blockchainHash?: string;
  result: VerificationResult;
  blockchainTxHash?: string;
  ipAddress?: string;
  userAgent?: string;
  verifiedAt: Date;
}

const verificationLogSchema = new Schema<IVerificationLog>(
  {
    certificate: {
      type: Schema.Types.ObjectId,
      ref: "Certificate",
    },
    verifier: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    verifierEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "Please provide a valid verifier email address"],
    },
    verifierType: {
      type: String,
      enum: ["student", "employer", "public"],
      default: "public",
      required: true,
    },
    submittedHash: {
      type: String,
      required: [true, "Submitted certificate hash is required"],
      trim: true,
      lowercase: true,
      match: [/^0x[a-fA-F0-9]{64}$/, "Submitted hash must be a valid SHA-256 hex hash"],
    },
    blockchainHash: {
      type: String,
      trim: true,
      lowercase: true,
    },
    result: {
      type: String,
      enum: ["verified", "invalid", "revoked"],
      required: true,
    },
    blockchainTxHash: {
      type: String,
      trim: true,
      lowercase: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    verifiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

verificationLogSchema.index({ certificate: 1, verifiedAt: -1 });
verificationLogSchema.index({ result: 1 });
verificationLogSchema.index({ verifierType: 1 });

const VerificationLog = model<IVerificationLog>("VerificationLog", verificationLogSchema);

export default VerificationLog;
