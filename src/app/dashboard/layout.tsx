import { LocaleProvider } from "@/components/locale-provider";
import { readUserLocale } from "@/utils/locale";
import { getVerifiedUser } from "@/utils/supabase/server";
import type { ReactNode } from "react";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { user } = await getVerifiedUser();
  return (
    <LocaleProvider initialLocale={readUserLocale(user?.user_metadata)}>
      {children}
    </LocaleProvider>
  );
}
