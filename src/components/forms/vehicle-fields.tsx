import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { VEHICLE_STATUSES, statusLabel } from "@/lib/types";

type Vehicle = {
  make: string;
  model: string;
  year: number;
  vin: string;
  color: string | null;
  mileage: number;
  bodyType: string | null;
  transmission: string | null;
  fuelType: string | null;
  costPrice: number;
  sellingPrice: number;
  status: string;
  description: string | null;
};

export function VehicleFields({ vehicle }: { vehicle?: Vehicle }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Make" name="make">
          <Input id="make" name="make" defaultValue={vehicle?.make} required placeholder="Toyota" />
        </Field>
        <Field label="Model" name="model">
          <Input id="model" name="model" defaultValue={vehicle?.model} required placeholder="Camry" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Year" name="year">
          <Input
            id="year"
            name="year"
            type="number"
            min={1900}
            max={2100}
            defaultValue={vehicle?.year ?? new Date().getFullYear()}
            required
          />
        </Field>
        <Field label="VIN" name="vin">
          <Input id="vin" name="vin" defaultValue={vehicle?.vin} required placeholder="VIN2024TOY0001" />
        </Field>
        <Field label="Colour" name="color">
          <Input id="color" name="color" defaultValue={vehicle?.color ?? ""} placeholder="Silver" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Mileage" name="mileage">
          <Input
            id="mileage"
            name="mileage"
            type="number"
            min={0}
            defaultValue={vehicle?.mileage ?? 0}
            required
          />
        </Field>
        <Field label="Body type" name="bodyType">
          <Input id="bodyType" name="bodyType" defaultValue={vehicle?.bodyType ?? ""} placeholder="Sedan" />
        </Field>
        <Field label="Transmission" name="transmission">
          <Select id="transmission" name="transmission" defaultValue={vehicle?.transmission ?? ""}>
            <option value="">Not specified</option>
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
            <option value="CVT">CVT</option>
            <option value="Dual-clutch">Dual-clutch</option>
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Fuel type" name="fuelType">
          <Select id="fuelType" name="fuelType" defaultValue={vehicle?.fuelType ?? ""}>
            <option value="">Not specified</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Electric">Electric</option>
          </Select>
        </Field>
        <Field label="Cost price" name="costPrice">
          <Input
            id="costPrice"
            name="costPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={vehicle?.costPrice}
            required
            placeholder="18000"
          />
        </Field>
        <Field label="Selling price" name="sellingPrice">
          <Input
            id="sellingPrice"
            name="sellingPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={vehicle?.sellingPrice}
            required
            placeholder="21500"
          />
        </Field>
      </div>
      <Field label="Status" name="status">
        <Select id="status" name="status" defaultValue={vehicle?.status ?? "IN_STOCK"}>
          {VEHICLE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabel[status]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Description" name="description">
        <Textarea
          id="description"
          name="description"
          defaultValue={vehicle?.description ?? ""}
          placeholder="Condition, service history, features…"
        />
      </Field>
    </>
  );
}
