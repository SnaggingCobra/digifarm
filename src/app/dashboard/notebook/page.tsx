import { redirect } from "next/navigation";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { FarmNotebook } from "@/app/dashboard/farm-notebook";
import { createClient, getVerifiedUser } from "@/utils/supabase/server";

export default async function FarmNotebookPage() {
  const { user, error } = await getVerifiedUser();
  if (!user) {
    redirect(error ? "/login?notice=unavailable" : "/login?notice=session");
  }

  const supabase = await createClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, farm_name, farm_location, farm_size, land_unit")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="page-shell">
      <DashboardNavigation activePath="/dashboard/notebook" />
      <main className="page-width dashboard-main">
        {profileError && (
          <p className="form-message error" role="alert">
            We couldn&apos;t load your farm profile. Your notebook tasks are still available.
          </p>
        )}
        <FarmNotebook
          userId={user.id}
          email={user.email ?? ""}
          initialMetadata={user.user_metadata ?? {}}
          initialProfile={profile}
        />
      </main>
    </div>
  );
}
