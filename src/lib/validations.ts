import { z } from "zod";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().optional(),
);

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  businessName: z.string().min(2).optional(),
});

export const vehicleSchema = z.object({
  make: z.string().trim().min(1, "Make is required"),
  model: z.string().trim().min(1, "Model is required"),
  year: z.coerce.number().int().min(1900).max(2100),
  vin: z.string().trim().min(5, "VIN must be at least 5 characters"),
  color: optionalText,
  mileage: z.coerce.number().int().min(0).default(0),
  bodyType: optionalText,
  transmission: optionalText,
  fuelType: optionalText,
  costPrice: z.coerce.number().min(0, "Cost price cannot be negative"),
  sellingPrice: z.coerce.number().min(0, "Selling price cannot be negative"),
  status: z.enum(["IN_STOCK", "RESERVED", "SOLD"]).default("IN_STOCK"),
  description: optionalText,
});

export const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.union([z.string().email("Enter a valid email address"), z.literal("")]).optional(),
  ),
  phone: z.string().trim().min(3, "Phone is required"),
  address: optionalText,
  notes: optionalText,
});

export const saleSchema = z.object({
  vehicleId: z.coerce.number().int(),
  customerId: z.coerce.number().int(),
  salePrice: z.coerce.number().min(0, "Sale price cannot be negative"),
  paymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER", "FINANCE", "LEASE"]).default("CASH"),
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).default("COMPLETED"),
  notes: optionalText,
});

export const expenseSchema = z.object({
  category: z.string().trim().min(1, "Category is required"),
  description: optionalText,
  amount: z.coerce.number().min(0, "Amount cannot be negative"),
  date: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.coerce.date().optional(),
  ),
});

export const employeeSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "MANAGER", "SALESPERSON"]).default("SALESPERSON"),
  phone: optionalText,
});

export const employeeUpdateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  role: z.enum(["ADMIN", "MANAGER", "SALESPERSON"]).optional(),
  phone: optionalText,
  active: z.coerce.boolean().optional(),
  password: z.string().min(6).optional(),
});

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Business name is required"),
  currency: z.enum(["USD", "EUR", "GBP", "PKR", "INR", "AED", "SAR", "CAD", "AUD"]),
  timezone: z.string().trim().min(1),
});

export function zodError(error: unknown, fallback = "Please check the form") {
  if (error instanceof z.ZodError) {
    return error.issues.map((issue) => issue.message).join(", ");
  }
  return fallback;
}
