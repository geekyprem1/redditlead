import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { getSavedLeads } from "@/lib/queries";
import { LeadsTable } from "@/components/dashboard/leads-table";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Saved Leads — ReddiLead" };

export default async function SavedPage() {
  const leads = await getSavedLeads();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Bookmark className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Saved Leads</h1>
          <p className="text-sm text-muted-foreground">
            {leads.length} {leads.length === 1 ? "lead" : "leads"} bookmarked for follow-up.
          </p>
        </div>
      </div>

      <LeadsTable leads={leads} />
    </div>
  );
}
