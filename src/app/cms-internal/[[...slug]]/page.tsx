import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAuthenticatedCmsSession } from "@/lib/auth";
import { getEffectiveAdminPath } from "@/lib/admin-config";
import { CmsDashboardClient } from "@/components/cms/CmsDashboardClient";

export const dynamic = "force-dynamic";

export default async function CmsInternalPage() {
  const hdrs = await headers();
  if (hdrs.get("x-cms-internal") !== "1") {
    notFound();
  }

  const [session, effectiveAdminPath] = await Promise.all([
    getAuthenticatedCmsSession(),
    getEffectiveAdminPath(),
  ]);

  const adminBase = hdrs.get("x-dami-admin-base") || effectiveAdminPath;

  return (
    <CmsDashboardClient
      initialAuthenticated={Boolean(session)}
      initialUsername={session?.username ?? ""}
      initialAdminPath={adminBase}
    />
  );
}
