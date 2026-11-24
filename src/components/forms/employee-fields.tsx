import { Field, Input, Select } from "@/components/ui/field";
import { statusLabel } from "@/lib/types";

export function EmployeeFields() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name">
          <Input id="name" name="name" required minLength={2} placeholder="Jamie Rivera" />
        </Field>
        <Field label="Phone" name="phone">
          <Input id="phone" name="phone" placeholder="555-0150" />
        </Field>
      </div>
      <Field label="Email" name="email">
        <Input id="email" name="email" type="email" required placeholder="jamie@showroom.com" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role" name="role">
          <Select id="role" name="role" defaultValue="SALESPERSON">
            {(["ADMIN", "MANAGER", "SALESPERSON"] as const).map((role) => (
              <option key={role} value={role}>
                {statusLabel[role] ?? role}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Temporary password" name="password" hint="At least 6 characters. Share it securely.">
          <Input id="password" name="password" type="password" minLength={6} required />
        </Field>
      </div>
    </>
  );
}
