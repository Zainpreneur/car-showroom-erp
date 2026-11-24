import { prisma } from "@/lib/prisma";
import type { SaleStatus, VehicleStatus } from "@/lib/types";

const startOfMonth = (date = new Date()) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1));
const startOfYear = (date = new Date()) => new Date(Date.UTC(date.getFullYear(), 0, 1));

export function monthLabels(months: number) {
  const now = new Date();
  return Array.from({ length: months }, (_, index) => {
    const start = new Date(Date.UTC(now.getFullYear(), now.getMonth() - (months - 1 - index), 1));
    return {
      key: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      label: start.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      start,
      end: new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1)),
    };
  });
}

const profit = (sale: { salePrice: number; vehicle: { costPrice: number } | null }) =>
  sale.vehicle ? sale.salePrice - sale.vehicle.costPrice : 0;

export async function getDashboardSummary(businessId: string) {
  const now = new Date();
  const [
    inventory,
    inStock,
    reserved,
    sold,
    customers,
    monthSales,
    yearSales,
    allSales,
    recentSales,
    monthExpenses,
    inventoryValue,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { businessId } }),
    prisma.vehicle.count({ where: { businessId, status: "IN_STOCK" } }),
    prisma.vehicle.count({ where: { businessId, status: "RESERVED" } }),
    prisma.vehicle.count({ where: { businessId, status: "SOLD" } }),
    prisma.customer.count({ where: { businessId } }),
    prisma.sale.findMany({
      where: { businessId, status: "COMPLETED", saleDate: { gte: startOfMonth(now) } },
      include: { vehicle: true },
    }),
    prisma.sale.findMany({
      where: { businessId, status: "COMPLETED", saleDate: { gte: startOfYear(now) } },
      include: { vehicle: true },
    }),
    prisma.sale.findMany({
      where: { businessId, status: "COMPLETED" },
      include: { vehicle: true },
    }),
    prisma.sale.findMany({
      where: { businessId },
      orderBy: { saleDate: "desc" },
      take: 6,
      include: {
        vehicle: true,
        customer: true,
        salesperson: { select: { id: true, name: true } },
      },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { businessId, date: { gte: startOfMonth(now) } },
    }),
    prisma.vehicle.aggregate({
      _sum: { costPrice: true },
      where: { businessId, status: "IN_STOCK" },
    }),
  ]);

  const summarize = (sales: typeof allSales) => ({
    count: sales.length,
    revenue: sales.reduce((total, sale) => total + sale.salePrice, 0),
    profit: sales.reduce((total, sale) => total + profit(sale), 0),
  });

  return {
    inventory: { total: inventory, inStock, reserved, sold },
    customers: { total: customers },
    sales: {
      month: summarize(monthSales),
      year: summarize(yearSales),
      allTime: summarize(allSales),
    },
    inventoryValue: inventoryValue._sum.costPrice ?? 0,
    monthExpenses: monthExpenses._sum.amount ?? 0,
    recentSales,
  };
}

export async function getSalesTrend(businessId: string, months = 6) {
  const windows = monthLabels(Math.min(months, 24));
  const sales = await prisma.sale.findMany({
    where: {
      businessId,
      status: "COMPLETED",
      saleDate: { gte: windows[0].start },
    },
    include: { vehicle: true },
  });

  return windows.map((window) => {
    const inWindow = sales.filter(
      (sale) => sale.saleDate >= window.start && sale.saleDate < window.end,
    );
    return {
      key: window.key,
      label: window.label,
      revenue: inWindow.reduce((total, sale) => total + sale.salePrice, 0),
      profit: inWindow.reduce((total, sale) => total + profit(sale), 0),
      count: inWindow.length,
    };
  });
}

export async function getVehicles({
  businessId,
  search,
  status,
  page = 1,
  pageSize = 10,
}: {
  businessId: string;
  search?: string;
  status?: VehicleStatus;
  page?: number;
  pageSize?: number;
}) {
  const where = {
    businessId,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { make: { contains: search } },
            { model: { contains: search } },
            { vin: { contains: search } },
            { color: { contains: search } },
          ],
        }
      : {}),
  };
  const take = Math.min(Math.max(pageSize, 1), 100);
  const skip = (Math.max(page, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.vehicle.findMany({ where, orderBy: { createdAt: "desc" }, take, skip }),
    prisma.vehicle.count({ where }),
  ]);
  return { items, total, page: Math.max(page, 1), pageSize: take, pageCount: Math.max(1, Math.ceil(total / take)) };
}

export async function getCustomers({
  businessId,
  search,
  page = 1,
  pageSize = 10,
}: {
  businessId: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const where = {
    businessId,
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : {}),
  };
  const take = Math.min(Math.max(pageSize, 1), 100);
  const skip = (Math.max(page, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { _count: { select: { sales: true } } },
    }),
    prisma.customer.count({ where }),
  ]);
  return { items, total, page: Math.max(page, 1), pageSize: take, pageCount: Math.max(1, Math.ceil(total / take)) };
}

export async function getSales({
  businessId,
  status,
  search,
  page = 1,
  pageSize = 10,
}: {
  businessId: string;
  status?: SaleStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const where = {
    businessId,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { vehicle: { make: { contains: search } } },
            { vehicle: { model: { contains: search } } },
            { customer: { name: { contains: search } } },
          ],
        }
      : {}),
  };
  const take = Math.min(Math.max(pageSize, 1), 100);
  const skip = (Math.max(page, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      orderBy: { saleDate: "desc" },
      take,
      skip,
      include: {
        vehicle: true,
        customer: true,
        salesperson: { select: { id: true, name: true } },
      },
    }),
    prisma.sale.count({ where }),
  ]);
  return { items, total, page: Math.max(page, 1), pageSize: take, pageCount: Math.max(1, Math.ceil(total / take)) };
}

export async function getExpenses({
  businessId,
  category,
  page = 1,
  pageSize = 10,
}: {
  businessId: string;
  category?: string;
  page?: number;
  pageSize?: number;
}) {
  const where = { businessId, ...(category ? { category } : {}) };
  const take = Math.min(Math.max(pageSize, 1), 100);
  const skip = (Math.max(page, 1) - 1) * take;
  const [items, total, aggregate] = await Promise.all([
    prisma.expense.findMany({ where, orderBy: { date: "desc" }, take, skip }),
    prisma.expense.count({ where }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { businessId } }),
  ]);
  return {
    items,
    total,
    allTimeTotal: aggregate._sum.amount ?? 0,
    page: Math.max(page, 1),
    pageSize: take,
    pageCount: Math.max(1, Math.ceil(total / take)),
  };
}

export async function getEmployees(businessId: string) {
  return prisma.user.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      phone: true,
      createdAt: true,
      _count: { select: { sales: true } },
    },
  });
}

export async function getVehicleDetail(businessId: string, id: number) {
  return prisma.vehicle.findFirst({
    where: { id, businessId },
    include: {
      sales: {
        include: {
          customer: true,
          salesperson: { select: { id: true, name: true } },
        },
        orderBy: { saleDate: "desc" },
      },
    },
  });
}

export async function getCustomerDetail(businessId: string, id: number) {
  return prisma.customer.findFirst({
    where: { id, businessId },
    include: {
      sales: {
        include: {
          vehicle: true,
          salesperson: { select: { id: true, name: true } },
        },
        orderBy: { saleDate: "desc" },
      },
    },
  });
}

export async function getSalesOptions(businessId: string) {
  const [vehicles, customers] = await Promise.all([
    prisma.vehicle.findMany({
      where: { businessId, status: { in: ["IN_STOCK", "RESERVED"] } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        make: true,
        model: true,
        year: true,
        vin: true,
        sellingPrice: true,
        status: true,
      },
    }),
    prisma.customer.findMany({
      where: { businessId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, phone: true },
    }),
  ]);
  return { vehicles, customers };
}

export async function getReportData(businessId: string, months = 6) {
  const windowStart = monthLabels(months)[0].start;
  const [trend, sales, expenses, vehicles] = await Promise.all([
    getSalesTrend(businessId, months),
    prisma.sale.findMany({
      where: { businessId },
      orderBy: { saleDate: "desc" },
      include: {
        vehicle: true,
        salesperson: { select: { id: true, name: true } },
        customer: { select: { id: true, name: true } },
      },
    }),
    prisma.expense.findMany({ where: { businessId } }),
    prisma.vehicle.findMany({ where: { businessId } }),
  ]);

  const completed = sales.filter(
    (sale) => sale.status === "COMPLETED" && sale.saleDate >= windowStart,
  );
  const expensesInRange = expenses.filter((expense) => expense.date >= windowStart);
  const bySalesperson = new Map<string, { name: string; count: number; revenue: number; profit: number }>();
  for (const sale of completed) {
    const key = String(sale.salespersonId);
    const entry = bySalesperson.get(key) ?? {
      name: sale.salesperson.name,
      count: 0,
      revenue: 0,
      profit: 0,
    };
    entry.count += 1;
    entry.revenue += sale.salePrice;
    entry.profit += profit(sale);
    bySalesperson.set(key, entry);
  }

  const byCategory = new Map<string, number>();
  for (const expense of expensesInRange) {
    byCategory.set(expense.category, (byCategory.get(expense.category) ?? 0) + expense.amount);
  }

  const byStatus = new Map<string, number>();
  for (const vehicle of vehicles) {
    byStatus.set(vehicle.status, (byStatus.get(vehicle.status) ?? 0) + 1);
  }

  const averageMargin = completed.length
    ? completed.reduce(
        (total, sale) => total + (sale.vehicle && sale.salePrice > 0 ? profit(sale) / sale.salePrice : 0),
        0,
      ) / completed.length
    : 0;

  return {
    trend,
    salespeople: Array.from(bySalesperson.values()).sort((a, b) => b.revenue - a.revenue),
    expenseCategories: Array.from(byCategory.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount),
    inventoryByStatus: Array.from(byStatus.entries()).map(([status, count]) => ({ status, count })),
    totalProfit: completed.reduce((total, sale) => total + profit(sale), 0),
    totalRevenue: completed.reduce((total, sale) => total + sale.salePrice, 0),
    totalExpenses: expensesInRange.reduce((total, expense) => total + expense.amount, 0),
    averageMargin: averageMargin * 100,
    recentSales: sales.slice(0, 8),
  };
}
