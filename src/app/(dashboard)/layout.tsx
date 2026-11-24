import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const business = await prisma.business.findUnique({
    where: { id: session.businessId },
    select: { name: true },
  });

  return (
    <AppShell
      user={{ name: session.name, email: session.email, role: session.role }}
      businessName={business?.name ?? "My Showroom"}
    >
      {children}
    </AppShell>
  );
}
