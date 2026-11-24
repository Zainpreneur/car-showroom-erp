export type Role = "ADMIN" | "MANAGER" | "SALESPERSON";
export type VehicleStatus = "IN_STOCK" | "RESERVED" | "SOLD";
export type SaleStatus = "PENDING" | "COMPLETED" | "CANCELLED";
export type PaymentMethod = "CASH" | "CARD" | "BANK_TRANSFER" | "FINANCE" | "LEASE";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export const VEHICLE_STATUSES: VehicleStatus[] = ["IN_STOCK", "RESERVED", "SOLD"];
export const SALE_STATUSES: SaleStatus[] = ["PENDING", "COMPLETED", "CANCELLED"];
export const PAYMENT_METHODS: PaymentMethod[] = ["CASH", "CARD", "BANK_TRANSFER", "FINANCE", "LEASE"];
export const EXPENSE_CATEGORIES = [
  "Rent",
  "Utilities",
  "Salaries",
  "Marketing",
  "Maintenance",
  "Insurance",
  "Other",
] as const;

export const statusLabel: Record<string, string> = {
  IN_STOCK: "In stock",
  RESERVED: "Reserved",
  SOLD: "Sold",
  PENDING: "Pending",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  ADMIN: "Admin",
  MANAGER: "Manager",
  SALESPERSON: "Salesperson",
};
