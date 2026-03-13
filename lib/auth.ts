import { cache } from "react";

/** Shared shape for auth (Supabase User has id + email). */
export type AuthUser = { id: string; email: string | null };

/**
 * Use in server components and API routes.
 * Returns the current Supabase user. Cached per request so layout + page only call auth once.
 */
export const getCurrentUser = cache(
  async (): Promise<{ data: { user: AuthUser | null } }> => {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return {
      data: {
        user: data.user ? { id: data.user.id, email: data.user.email ?? null } : null,
      },
    };
  }
);
