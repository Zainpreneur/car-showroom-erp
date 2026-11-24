import { Field, Input, Select } from "@/components/ui/field";
import { statusLabel } from "@/lib/types";

type Employee = {
  name: string;
  role: string;
  phone: string | null;
};

export function EmployeeEditFields({ employee }: { employee: Employee }) {
  return (
    <>
      <Field label="Full name" name="name">
        <Input id="name" name="name" defaultValue={employee.name} required minLength={2} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role" name="role">
          <Select id="role" name="role" defaultValue={employee.role}>
            {(["ADMIN", "MANAGER", "SALESPERSON"] as const).map((role) => (
              <option key={role} value={role}>
                {statusLabel[role]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Phone" name="phone">
          <Input id="phone" name="phone" defaultValue={employee.phone ?? ""} />
        </Field>
      </div>
      <Field label="New password" name="password" hint="Leave blank to keep the current password.">
        <Input id="password" name="password" type="password" minLength={6} />
      </Field>
    </>
  );
}
