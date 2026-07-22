import { Document, Schema, Types, model } from "mongoose";

export type CertificateStatus = "issued" | "revoked";

/**
 * Certificate document interface.
 * certificateHash is dual-stored: on MongoDB (for fast lookup) AND on-chain (for immutability).
 */
export interface ICertificate extends Document {
  // Student / Recipient Info 
  studentName: string;
  registrationNumber: string;
  studentEmail: string;

  // Academic Details 
  institutionName: string;
  course: string;
  degree: string;
  graduationDate: Date;
  gpa?: string; 
  classification?: string; // e.g. "First Class Honors", "Second Class Lower"
  skills?: string[]; // This is optional not needed - or can be added by the student upon verification status valid

  //  Certificate Identity 
  certificateNumber: string; // This will be used to display the number of certificates 
  certificateHash: string;

  // Blockchain Metadata 
  blockchainTxHash?: string;      
  blockchainCertificateId?: string; 

  // Document URLs 
  qrCodeUrl?: string;
  certificatePdfUrl?: string;

  //  Status & Audit 
  status: CertificateStatus;
  issuedBy: Types.ObjectId;     
  issuedAt: Date;
  revokedAt?: Date;
  revocationReason?: string;
}

const certificateSchema = new Schema<ICertificate>(
  {
    // Student / Recipient Info 
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      minlength: 2,
      maxlength: 80,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, "Student registration number is required"],
      trim: true,
      uppercase: true,
    },
    studentEmail: {
      type: String,
      required: [true, "Student email is required for certificate delivery"],
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "Please provide a valid email address"],
    },

    // Academic Details 
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      maxlength: 120,
    },
    course: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
      maxlength: 120,
    },
    degree: {
      type: String,
      required: [true, "Degree is required"],
      trim: true,
      maxlength: 120,
    },
    graduationDate: {
      type: Date,
      required: [true, "Graduation date is required"],
    },
    gpa: {
      type: String,
      trim: true,
    },
    classification: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    skills: {
      type: [String],
      default: [],
    },

    // Certificate Identity 
    certificateNumber: {
      type: String,
      required: [true, "Certificate number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    certificateHash: {
      type: String,
      required: [true, "Certificate hash is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^0x[a-fA-F0-9]{64}$/, "Certificate hash must be a valid SHA-256 hex string"],
    },

    // Blockchain Metadata 
    blockchainTxHash: {
      type: String,
      trim: true,
      lowercase: true,
    },
    blockchainCertificateId: {
      type: String,
      trim: true,
    },

    // Document URLs 
    qrCodeUrl: {
      type: String,
      trim: true,
    },
    certificatePdfUrl: {
      type: String,
      trim: true,
    },

    // Status & Audit 
    status: {
      type: String,
      enum: ["issued", "revoked"],
      default: "issued",
      required: true,
    },
    issuedBy: {
      type: Schema.Types.ObjectId,
      ref: "admin", // This will vary depending on the school name admin - The school name is the admin
      required: [true, "Issuing admin is required"],
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    revokedAt: {
      type: Date,
    },
    revocationReason: {
      type: String,
      trim: true,
      maxlength: 250,
    },
  },
  { timestamps: true }
);

// ── Indexes 

// Fast lookup by hash (primary verification path)
certificateSchema.index({ certificateHash: 1 }, { unique: true });

// Filter by student across an institution
certificateSchema.index({ registrationNumber: 1, institutionName: 1 });

// Admin dashboard queries
certificateSchema.index({ status: 1 });
certificateSchema.index({ issuedBy: 1, issuedAt: -1 });

// Human-readable cert number lookups
certificateSchema.index({ certificateNumber: 1 }, { unique: true });

const Certificate = model<ICertificate>("Certificate", certificateSchema);

export default Certificate;
