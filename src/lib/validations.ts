import { z } from 'zod';

// Enum schemas
export const citySchema = z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']);
export const propertyTypeSchema = z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']);
export const bhkSchema = z.enum(['1', '2', '3', '4', 'Studio']);
export const purposeSchema = z.enum(['Buy', 'Rent']);
export const timelineSchema = z.enum(['0-3m', '3-6m', '>6m', 'Exploring']);
export const sourceSchema = z.enum(['Website', 'Referral', 'Walk-in', 'Call', 'Other']);
export const statusSchema = z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']);

// Phone validation (10-15 digits)
const phoneRegex = /^\d{10,15}$/;

// Base buyer schema
export const buyerSchema = z.object({
  fullName: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be less than 80 characters'),
  
  email: z.string()
    .email('Invalid email format')
    .optional()
    .or(z.literal('')),
  
  phone: z.string()
    .regex(phoneRegex, 'Phone must be 10-15 digits'),
  
  city: citySchema,
  
  propertyType: propertyTypeSchema,
  
  bhk: bhkSchema.optional(),
  
  purpose: purposeSchema,
  
  budgetMin: z.number()
    .int('Budget must be a whole number')
    .positive('Budget must be positive')
    .optional(),
  
  budgetMax: z.number()
    .int('Budget must be a whole number')
    .positive('Budget must be positive')
    .optional(),
  
  timeline: timelineSchema,
  
  source: sourceSchema,
  
  status: statusSchema.default('New'),
  
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .or(z.literal('')),
  
  tags: z.array(z.string()).optional().default([]),
})
.refine((data) => {
  // BHK required for Apartment/Villa
  if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
    return false;
  }
  return true;
}, {
  message: 'BHK is required for Apartment and Villa properties',
  path: ['bhk'],
})
.refine((data) => {
  // Budget max should be >= budget min
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false;
  }
  return true;
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budgetMax'],
});

// Create buyer schema (without ID and timestamps)
export const createBuyerSchema = buyerSchema;

// Update buyer schema (with optional ID for updates)
export const updateBuyerSchema = buyerSchema.safeExtend({
  id: z.string().uuid(),
  updatedAt: z.date().optional(),
});

// Search/Filter schema
export const buyerFiltersSchema = z.object({
  search: z.string().optional(),
  city: citySchema.optional(),
  propertyType: propertyTypeSchema.optional(),
  status: statusSchema.optional(),
  timeline: timelineSchema.optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});

// CSV import schema
export const csvBuyerSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(phoneRegex),
  city: citySchema,
  propertyType: propertyTypeSchema,
  bhk: bhkSchema.optional().or(z.literal('')),
  purpose: purposeSchema,
  budgetMin: z.string().optional().transform((val) => val ? parseInt(val, 10) : undefined),
  budgetMax: z.string().optional().transform((val) => val ? parseInt(val, 10) : undefined),
  timeline: timelineSchema,
  source: sourceSchema,
  notes: z.string().max(1000).optional().or(z.literal('')),
  tags: z.string().optional().transform((val) => val ? val.split(',').map(tag => tag.trim()) : []),
  status: statusSchema.default('New'),
});

// Types
export type Buyer = z.infer<typeof buyerSchema>;
export type CreateBuyer = z.infer<typeof createBuyerSchema>;
export type UpdateBuyer = z.infer<typeof updateBuyerSchema>;
export type BuyerFilters = z.infer<typeof buyerFiltersSchema>;
export type CsvBuyer = z.infer<typeof csvBuyerSchema>;