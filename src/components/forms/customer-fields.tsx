import { Field, Input, Textarea } from "@/components/ui/field";

type Customer = {
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
  notes: string | null;
};

export function CustomerFields({ customer }: { customer?: Customer }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name">
          <Input id="name" name="name" defaultValue={customer?.name} required placeholder="Jordan Buyer" />
        </Field>
        <Field label="Phone" name="phone">
          <Input id="phone" name="phone" defaultValue={customer?.phone} required placeholder="555-0100" />
        </Field>
      </div>
      <Field label="Email" name="email">
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={customer?.email ?? ""}
          placeholder="jordan@example.com"
        />
      </Field>
      <Field label="Address" name="address">
        <Input id="address" name="address" defaultValue={customer?.address ?? ""} placeholder="123 Main St" />
      </Field>
      <Field label="Notes" name="notes">
        <Textarea
          id="notes"
          name="notes"
          defaultValue={customer?.notes ?? ""}
          placeholder="Preferences, follow-ups, budget…"
        />
      </Field>
    </>
  );
}
