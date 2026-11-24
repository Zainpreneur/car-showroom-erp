"use client";

import { useMemo, useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { PAYMENT_METHODS, SALE_STATUSES, statusLabel } from "@/lib/types";

type VehicleOption = {
  id: number;
  make: string;
  model: string;
  year: number;
  vin: string;
  sellingPrice: number;
  status: string;
};

type CustomerOption = { id: number; name: string; phone: string };

export function SaleFields({
  vehicles,
  customers,
}: {
  vehicles: VehicleOption[];
  customers: CustomerOption[];
}) {
  const [vehicleId, setVehicleId] = useState("");
  const [salePrice, setSalePrice] = useState("");

  const selected = useMemo(
    () => vehicles.find((vehicle) => String(vehicle.id) === vehicleId),
    [vehicleId, vehicles],
  );

  return (
    <>
      <Field
        label="Vehicle"
        name="vehicleId"
        hint={
          selected
            ? `${selected.year} ${selected.make} ${selected.model} · asking ${selected.sellingPrice.toLocaleString("en-US")}`
            : "Only in-stock and reserved vehicles are listed."
        }
      >
        <Select
          id="vehicleId"
          name="vehicleId"
          value={vehicleId}
          onChange={(event) => {
            const next = event.target.value;
            setVehicleId(next);
            const vehicle = vehicles.find((item) => String(item.id) === next);
            setSalePrice(vehicle ? String(vehicle.sellingPrice) : "");
          }}
          required
        >
          <option value="">Select a vehicle</option>
          {vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.year} {vehicle.make} {vehicle.model} — {vehicle.vin}
              {vehicle.status === "RESERVED" ? " (reserved)" : ""}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Customer" name="customerId">
        <Select id="customerId" name="customerId" defaultValue="" required>
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} — {customer.phone}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sale price" name="salePrice">
          <Input
            id="salePrice"
            name="salePrice"
            type="number"
            min={0}
            step="0.01"
            value={salePrice}
            onChange={(event) => setSalePrice(event.target.value)}
            required
            placeholder="0.00"
          />
        </Field>
        <Field label="Payment method" name="paymentMethod">
          <Select id="paymentMethod" name="paymentMethod" defaultValue="CASH">
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method
                  .toLowerCase()
                  .split("_")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Status" name="status">
        <Select id="status" name="status" defaultValue="COMPLETED">
          {SALE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabel[status]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Notes" name="notes">
        <Textarea id="notes" name="notes" placeholder="Deposit, financing, delivery details…" />
      </Field>
    </>
  );
}
