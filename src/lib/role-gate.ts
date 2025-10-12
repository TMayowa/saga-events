import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Server-side role gate that redirects users if they don't have sufficient permissions.
 * 
 * @param required - The minimum required role ("admin" or "organizer")
 * @returns The session object if authorized
 * @throws Redirects to /sign-in if not authenticated, or / if insufficient permissions
 */
export async function ensureRole(required: "admin" | "organizer") {
  const session = await auth();
  
  // Redirect to sign-in if not authenticated
  if (!session?.user?.id) {
    redirect("/sign-in?next=" + encodeURIComponent("/admin"));
  }

  // Get user role with fallback to 'attendee'
  const role = (session.user as any).role as "attendee" | "organizer" | "admin" | undefined;
  
  // Role hierarchy: admin (3) > organizer (2) > attendee (1)
  const rank = (r?: string) => {
    if (r === "admin") return 3;
    if (r === "organizer") return 2;
    return 1;
  };

  // Redirect to home if insufficient permissions
  if (rank(role) < rank(required)) {
    redirect("/");
  }

  return session;
}

/**
 * Check if the current user has a specific role without redirecting
 * 
 * @param requiredRole - The role to check
 * @returns True if user has the required role or higher
 */
export async function hasRole(requiredRole: "admin" | "organizer" | "attendee"): Promise<boolean> {
  const session = await auth();
  if (!session?.user?.id) return false;

  const role = (session.user as any).role as "attendee" | "organizer" | "admin" | undefined;
  const rank = (r?: string) => {
    if (r === "admin") return 3;
    if (r === "organizer") return 2;
    return 1;
  };

  return rank(role) >= rank(requiredRole);
}
