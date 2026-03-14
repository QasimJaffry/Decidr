import { cache } from "react";

/** Shared shape for auth (Supabase User has id + email). */
export type AuthUser = { id: string; email: string | null };

/**
 * Use in server components and API routes.
 * Returns the current user. When NEXT_PUBLIC_BYPASS_AUTH=true and no Supabase session, returns demo user (mock data, no Supabase).
 */
export const getCurrentUser = cache(
  async (): Promise<{ data: { user: AuthUser | null } }> => {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      return {
        data: {
          user: { id: data.user.id, email: data.user.email ?? null },
        },
      };
    }
    const { isBypassAuth, DEMO_USER_ID } = await import("@/lib/demo-bypass");
    if (isBypassAuth()) {
      return {
        data: {
          user: { id: DEMO_USER_ID, email: "sarah.chen@acme.co" },
        },
      };
    }
    return { data: { user: null } };
  }
);
