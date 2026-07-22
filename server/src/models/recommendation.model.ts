import { Document, Schema, Types, model } from "mongoose";

interface ISourceProfile {
  degree: string;
  course: string;
  gpa?: string;
  skills: string[];
  locationPreference?: string;
}

interface IRecommendedRole {
  title: string;
  matchScore: number;
  reason: string;
  requiredSkills: string[];
  missingSkills: string[];
}

interface IJobMatch {
  title: string;
  company: string;
  location?: string;
  url?: string;
  salaryRange?: string;
  matchScore: number;
}

export interface IRecommendation extends Document {
  certificate: Types.ObjectId;
  user?: Types.ObjectId;
  sourceProfile: ISourceProfile;
  recommendedRoles: IRecommendedRole[];
  suggestedSkills: string[];
  marketInsights: string[];
  jobMatches: IJobMatch[];
  generatedAt: Date;
}

const sourceProfileSchema = new Schema<ISourceProfile>(
  {
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    course: {
      type: String,
      required: true,
      trim: true,
    },
    gpa: {
      type: String,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    locationPreference: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const recommendedRoleSchema = new Schema<IRecommendedRole>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const jobMatchSchema = new Schema<IJobMatch>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    url: {
      type: String,
      trim: true,
    },
    salaryRange: {
      type: String,
      trim: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
  },
  { _id: false }
);

const recommendationSchema = new Schema<IRecommendation>(
  {
    certificate: {
      type: Schema.Types.ObjectId,
      ref: "Certificate",
      required: [true, "Certificate reference is required"],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    sourceProfile: {
      type: sourceProfileSchema,
      required: true,
    },
    recommendedRoles: {
      type: [recommendedRoleSchema],
      default: [],
    },
    suggestedSkills: {
      type: [String],
      default: [],
    },
    marketInsights: {
      type: [String],
      default: [],
    },
    jobMatches: {
      type: [jobMatchSchema],
      default: [],
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

recommendationSchema.index({ certificate: 1, generatedAt: -1 });
recommendationSchema.index({ user: 1, generatedAt: -1 });

const Recommendation = model<IRecommendation>("Recommendation", recommendationSchema);

export default Recommendation;
