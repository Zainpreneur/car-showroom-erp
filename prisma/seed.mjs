import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

const monthsAgo = (months, day = 12) => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth() - months, day, 10, 0, 0));
};

async function main() {
  const business = await prisma.business.upsert({
    where: { name: "Demo Showroom" },
    update: { currency: "USD", timezone: "UTC" },
    create: {
      name: "Demo Showroom",
      description: "Premium pre-owned vehicle showroom",
      currency: "USD",
      timezone: "UTC",
    },
  });
  const businessId = business.id;

  const admin = await prisma.user.upsert({
    where: { email_businessId: { email: "admin@showroom.com", businessId } },
    update: { role: "ADMIN", active: true, passwordHash: hashSync("Admin123!", 10) },
    create: {
      name: "Admin User",
      email: "admin@showroom.com",
      passwordHash: hashSync("Admin123!", 10),
      role: "ADMIN",
      businessId,
    },
  });

  await prisma.user.upsert({
    where: { email_businessId: { email: "manager@showroom.com", businessId } },
    update: { role: "MANAGER", active: true, passwordHash: hashSync("Manager123!", 10) },
    create: {
      name: "Morgan Manager",
      email: "manager@showroom.com",
      passwordHash: hashSync("Manager123!", 10),
      role: "MANAGER",
      businessId,
    },
  });

  const salesperson = await prisma.user.upsert({
    where: { email_businessId: { email: "sales@showroom.com", businessId } },
    update: { role: "SALESPERSON", active: true, passwordHash: hashSync("Sales123!", 10) },
    create: {
      name: "Sam Salesperson",
      email: "sales@showroom.com",
      passwordHash: hashSync("Sales123!", 10),
      role: "SALESPERSON",
      businessId,
    },
  });

  const vehicleSeeds = [
    ["Toyota", "Camry", 2022, "Silver", 15000, "Sedan", "Automatic", "Petrol", 18000, 21500],
    ["Honda", "CR-V", 2021, "White", 22000, "SUV", "Automatic", "Petrol", 21000, 24999],
    ["Ford", "Mustang GT", 2020, "Red", 30500, "Coupe", "Manual", "Petrol", 24000, 28900],
    ["Tesla", "Model 3 Long Range", 2023, "Blue", 5000, "Sedan", "Automatic", "Electric", 32000, 36500],
    ["BMW", "3 Series 330i", 2022, "Black", 18000, "Sedan", "Automatic", "Petrol", 29500, 33900],
    ["Mercedes-Benz", "GLC 300", 2021, "Grey", 27000, "SUV", "Automatic", "Petrol", 34500, 39900],
    ["Audi", "A4 Premium", 2020, "White", 34000, "Sedan", "Automatic", "Petrol", 22500, 26900],
    ["Hyundai", "Tucson", 2022, "Silver", 21000, "SUV", "Automatic", "Petrol", 19500, 22900],
    ["Kia", "Telluride", 2023, "Black", 12000, "SUV", "Automatic", "Petrol", 31000, 35900],
    ["Porsche", "Macan", 2021, "Grey", 24000, "SUV", "Automatic", "Petrol", 44000, 51900],
    ["Volkswagen", "Golf GTI", 2020, "Red", 29000, "Hatchback", "Manual", "Petrol", 19000, 22900],
    ["Subaru", "Outback", 2021, "Green", 33000, "Wagon", "Automatic", "Petrol", 20500, 24500],
    ["Lexus", "ES 350", 2022, "White", 16000, "Sedan", "Automatic", "Petrol", 28000, 32400],
    ["Jeep", "Wrangler", 2020, "Orange", 41000, "SUV", "Automatic", "Petrol", 25500, 29900],
    ["Nissan", "Altima", 2019, "Silver", 45000, "Sedan", "Automatic", "Petrol", 14000, 17400],
    ["Chevrolet", "Silverado", 2021, "Blue", 38000, "Truck", "Automatic", "Petrol", 29000, 34400],
  ];

  const vehicles = [];
  for (const [make, model, year, color, mileage, bodyType, transmission, fuelType, costPrice, sellingPrice] of vehicleSeeds) {
    const vin = `VIN${year}${make.slice(0, 3).toUpperCase()}${String(vehicles.length + 1).padStart(4, "0")}`;
    const vehicle = await prisma.vehicle.upsert({
      where: { vin_businessId: { vin, businessId } },
      update: {},
      create: {
        make,
        model,
        year,
        vin,
        color,
        mileage,
        bodyType,
        transmission,
        fuelType,
        costPrice,
        sellingPrice,
        status: "IN_STOCK",
        description: `${year} ${make} ${model} — professionally inspected, clean title, full service history.`,
        businessId,
      },
    });
    vehicles.push(vehicle);
  }

  const customerSeeds = [
    ["Jordan Buyer", "jordan@example.com", "555-0100", "123 Main St"],
    ["Alex Morgan", "alex@example.com", "555-0101", "18 Oak Ave"],
    ["Priya Shah", "priya@example.com", "555-0102", "42 Lake Rd"],
    ["Daniel Carter", "daniel@example.com", "555-0103", "9 Pine St"],
    ["Emily Chen", "emily@example.com", "555-0104", "77 Maple Dr"],
    ["Omar Haddad", "omar@example.com", "555-0105", "5 Cedar Ln"],
    ["Sofia Rodriguez", "sofia@example.com", "555-0106", "31 Sunset Blvd"],
    ["Liam Wilson", "liam@example.com", "555-0107", "64 Hill St"],
    ["Aisha Khan", "aisha@example.com", "555-0108", "12 River Rd"],
    ["Noah Brown", "noah@example.com", "555-0109", "88 Market St"],
    ["Grace Lee", "grace@example.com", "555-0110", "3 Park Ave"],
  ];

  const customers = [];
  for (const [name, email, phone, address] of customerSeeds) {
    const customer = await prisma.customer.upsert({
      where: { email_businessId: { email, businessId } },
      update: {},
      create: { name, email, phone, address, businessId },
    });
    customers.push(customer);
  }

  const saleSeeds = [
    [0, 0, 5, "COMPLETED", 21000, "FINANCE"],
    [4, 1, 5, "COMPLETED", 33200, "CASH"],
    [7, 2, 4, "COMPLETED", 22500, "CARD"],
    [1, 3, 3, "COMPLETED", 24500, "FINANCE"],
    [10, 4, 3, "COMPLETED", 21800, "CASH"],
    [12, 5, 3, "COMPLETED", 31900, "BANK_TRANSFER"],
    [5, 6, 2, "COMPLETED", 39200, "FINANCE"],
    [8, 7, 1, "COMPLETED", 35100, "CASH"],
    [11, 8, 1, "COMPLETED", 24000, "CARD"],
    [14, 9, 1, "COMPLETED", 16900, "CASH"],
    [15, 10, 0, "COMPLETED", 33900, "FINANCE"],
    [2, 0, 0, "PENDING", 28500, "FINANCE"],
    [9, 1, 0, "CANCELLED", 51000, "CASH"],
  ];

  for (const [vIdx, cIdx, ago, status, salePrice, paymentMethod] of saleSeeds) {
    const vehicle = vehicles[vIdx];
    const customer = customers[cIdx];
    const existingSale = await prisma.sale.findFirst({
      where: { vehicleId: vehicle.id, businessId, status },
    });
    if (!existingSale) {
      await prisma.sale.create({
        data: {
          vehicleId: vehicle.id,
          customerId: customer.id,
          salespersonId: vIdx % 2 === 0 ? salesperson.id : admin.id,
          salePrice,
          paymentMethod,
          status,
          saleDate: monthsAgo(ago, 3 + (vIdx % 20)),
          notes: status === "PENDING" ? "Deposit received, financing approval pending." : null,
          businessId,
        },
      });
    }
    if (status !== "CANCELLED") {
      await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: { status: status === "PENDING" ? "RESERVED" : "SOLD" },
      });
    }
  }

  const expenseCount = await prisma.expense.count({ where: { businessId } });
  if (expenseCount === 0) {
    const expenses = [
      ["Rent", "Showroom rent", 4200, 5],
      ["Utilities", "Electricity and water", 680, 5],
      ["Salaries", "Payroll", 8500, 5],
      ["Marketing", "Online listings", 1200, 5],
      ["Insurance", "General liability", 950, 4],
      ["Rent", "Showroom rent", 4200, 4],
      ["Utilities", "Electricity and water", 720, 4],
      ["Salaries", "Payroll", 8500, 4],
      ["Maintenance", "Facility repairs", 540, 3],
      ["Rent", "Showroom rent", 4200, 3],
      ["Utilities", "Electricity and water", 690, 3],
      ["Salaries", "Payroll", 8900, 3],
      ["Marketing", "Social campaign", 1500, 2],
      ["Rent", "Showroom rent", 4200, 2],
      ["Salaries", "Payroll", 8900, 2],
      ["Utilities", "Electricity and water", 710, 2],
      ["Rent", "Showroom rent", 4200, 1],
      ["Salaries", "Payroll", 8900, 1],
      ["Marketing", "Launch event", 2100, 1],
      ["Utilities", "Electricity and water", 740, 1],
      ["Insurance", "Vehicle inventory policy", 1100, 0],
      ["Rent", "Showroom rent", 4200, 0],
      ["Salaries", "Payroll", 8900, 0],
      ["Maintenance", "Detailing equipment", 380, 0],
    ];
    await prisma.expense.createMany({
      data: expenses.map(([category, description, amount, ago]) => ({
        category,
        description,
        amount,
        date: monthsAgo(ago, 6),
        businessId,
      })),
    });
  }

  console.log("Seed complete.");
  console.log("Admin:      admin@showroom.com / Admin123!");
  console.log("Manager:    manager@showroom.com / Manager123!");
  console.log("Sales:      sales@showroom.com / Sales123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
