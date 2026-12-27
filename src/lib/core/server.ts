import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Common server-side authentication tracking utility using Next.js headers()
 */
export async function getServerAuth() {
  try {
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });
    return session;
  } catch (err) {
    console.error("Error retrieving server auth session:", err);
    return null;
  }
}
