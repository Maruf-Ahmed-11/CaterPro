import { authClient } from "./auth-client";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URI || "").replace(/\/$/, "");

/**
 * Retrieves the current user's signed JWT token on the client side.
 * Primary: BetterAuth jwtClient plugin (verified via Remote JWKS).
 * Fallback: Express server /jwt endpoint (signed with JWT_SECRET).
 */
export const getTokenFromClient = async (
  forceRefresh = false
): Promise<string | null> => {
  if (typeof window === "undefined") return null;

  if (forceRefresh) {
    localStorage.removeItem("access-token");
  }

  try {
    const { data } = await authClient.token();
    const token = data?.token;
    if (token) {
      localStorage.setItem("access-token", token);
      return token;
    }
  } catch (error) {
    console.error("Error retrieving JWT token from BetterAuth:", error);
  }

  // Fallback: request HS256 token from CaterPro-Server (/jwt) using active session
  if (API_BASE_URL) {
    try {
      const { data: sessionData } = await authClient.getSession();
      const user = sessionData?.user as
        | { id?: string; email?: string | null; name?: string | null; role?: string | null }
        | undefined;
      if (user?.email) {
        const res = await fetch(`${API_BASE_URL}/jwt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: user.id || "",
            email: user.email,
            name: user.name || "",
            role: user.role || "customer",
          }),
        });
        if (res.ok) {
          const jwtData = (await res.json()) as { token?: string };
          if (jwtData.token) {
            localStorage.setItem("access-token", jwtData.token);
            return jwtData.token;
          }
        }
      }
    } catch (error) {
      console.error("Error retrieving fallback JWT token from server:", error);
    }
  }

  return localStorage.getItem("access-token");
};
