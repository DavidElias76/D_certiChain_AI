import Institution from "../models/institution.model";
import type { CustomError } from "../types/error.types";

type InstitutionInput = {
  name: string;
  shortCode: string;
  domain: string;
  walletAddress?: string;
  description?: string;
  isActive?: boolean;
};

// GET all institutions
export const getInstitutionsService = async () => {
  return Institution.find({ isActive: true })
    .select("-__v")
    .lean();
};

// CREATE a new institution
export const addInstitutionsService = async (data: InstitutionInput) => {
  // Check for duplicate domain
  const existingByDomain = await Institution.findOne({ domain: data.domain.toLowerCase() });
  if (existingByDomain) {
    const error = new Error("An institution with this domain already exists") as CustomError;
    error.statusCode = 409;
    throw error;
  }

  // Check for duplicate shortCode
  const existingByCode = await Institution.findOne({
    shortCode: data.shortCode.toUpperCase(),
  });
  if (existingByCode) {
    const error = new Error("An institution with this short code already exists") as CustomError;
    error.statusCode = 409;
    throw error;
  }

  const newInstitution = await Institution.create({
    name: data.name.trim(),
    shortCode: data.shortCode.toUpperCase().trim(),
    domain: data.domain.toLowerCase().trim(),
    walletAddress: data.walletAddress?.toLowerCase().trim(),
    description: data.description?.trim(),
    isActive: data.isActive ?? true,
  });

  return newInstitution;
};

// UPDATE an institution by ID
export const updateInstitutionService = async (
  id: string,
  updates: Partial<InstitutionInput>
) => {
  // Normalize shortCode and domain if provided
  if (updates.shortCode) updates.shortCode = updates.shortCode.toUpperCase().trim();
  if (updates.domain) updates.domain = updates.domain.toLowerCase().trim();
  if (updates.walletAddress) updates.walletAddress = updates.walletAddress.toLowerCase().trim();
  if (updates.name) updates.name = updates.name.trim();
  if (updates.description !== undefined) updates.description = updates.description?.trim();

  const updated = await Institution.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const error = new Error("Institution not found") as CustomError;
    error.statusCode = 404;
    throw error;
  }

  return updated;
};

// DELETE (soft-disable) an institution
export const deleteInstitutionService = async (id: string) => {
  // Soft delete: set isActive to false instead of removing the record
  const deleted = await Institution.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true }
  );

  if (!deleted) {
    const error = new Error("Institution not found") as CustomError;
    error.statusCode = 404;
    throw error;
  }

  return deleted;
};

// GET a single institution by ID
export const getInstitutionByIdService = async (id: string) => {
  const institution = await Institution.findById(id).lean();
  if (!institution) {
    const error = new Error("Institution not found") as CustomError;
    error.statusCode = 404;
    throw error;
  }
  return institution;
};