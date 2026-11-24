import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { EXPENSE_CATEGORIES } from "@/lib/types";

type Expense = {
  category: string;
  description: string | null;
  amount: number;
  date: Date;
};

function toDateInput(date: Date | undefined) {
  if (!date) return new Date().toISOString().slice(0, 10);
  return new Date(date).toISOString().slice(0, 10);
}

export function ExpenseFields({ expense }: { expense?: Expense }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" name="category">
          <Select id="category" name="category" defaultValue={expense?.category ?? "Rent"} required>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Amount" name="amount">
          <Input
            id="amount"
            name="amount"
            type="number"
            min={0}
            step="0.01"
            defaultValue={expense?.amount}
            required
            placeholder="4200"
          />
        </Field>
      </div>
      <Field label="Date" name="date">
        <Input id="date" name="date" type="date" defaultValue={toDateInput(expense?.date)} required />
      </Field>
      <Field label="Description" name="description">
        <Textarea
          id="description"
          name="description"
          defaultValue={expense?.description ?? ""}
          placeholder="What was this expense for?"
        />
      </Field>
    </>
  );
}
