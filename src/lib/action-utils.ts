export function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function dbErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
    return "A record with these unique details already exists.";
  }
  if (error && typeof error === "object" && "code" in error && error.code === "P2003") {
    return "This record is referenced by another record and cannot be changed.";
  }
  return fallback;
}
