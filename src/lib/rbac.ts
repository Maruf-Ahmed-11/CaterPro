import { NextResponse } from "next/server";
import { getServerAuth } from "@/lib/core/server";
import { getDb } from "@/lib/db";
import type { UserRole } from "@/types";

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

type AuthSuccess = { ok: true; user: AuthenticatedActor };
type AuthFailure = { ok: false; response: NextResponse };

/**
 * Authenticates the current request via BetterAuth session cookie
 * and resolves the user's authoritative role from MongoDB.
 */
export async function requireAuth(): Promise<AuthSuccess | AuthFailure> {
  const session = await getServerAuth();
  const rawUser = session?.user as
    | { id?: string; name?: string | null; email?: string | null; role?: string | null }
    | undefined;

  const email = (rawUser?.email || "").toLowerCase().trim();
  if (!email) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  let resolvedRole: UserRole = "customer";
  try {
    const db = await getDb();
    const dbUser = await db
      .collection("user")
      .findOne({ email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } });
    const rawRole = String(dbUser?.role || rawUser?.role || "customer").toLowerCase();
    if (rawRole === "admin" || rawRole === "manager" || rawRole === "customer") {
      resolvedRole = rawRole;
    }
  } catch {
    const fallbackRole = String(rawUser?.role || "customer").toLowerCase();
    if (fallbackRole === "admin" || fallbackRole === "manager") {
      resolvedRole = fallbackRole;
    }
  }

  return {
    ok: true,
    user: {
      id: rawUser?.id || "",
      name: rawUser?.name || email,
      email,
      role: resolvedRole,
    },
  };
}

/**
 * Enforces both authentication (401) and role authorization (403).
 */
export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthSuccess | AuthFailure> {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult;

  if (!allowedRoles.includes(authResult.user.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: insufficient role permissions." },
        { status: 403 }
      ),
    };
  }

  return authResult;
}
