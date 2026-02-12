import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./server";

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/sign-in");
  }
  return session;
}

export async function requireTeam() {
  const session = await requireSession();
  let teamId = session.session.activeOrganizationId;

  if (!teamId) {
    // Try to find and activate the user's first organization
    const orgs = await auth.api.listOrganizations({
      headers: await headers(),
    });
    if (orgs && orgs.length > 0) {
      await auth.api.setActiveOrganization({
        headers: await headers(),
        body: { organizationId: orgs[0].id },
      });
      teamId = orgs[0].id;
    }
  }

  if (!teamId) {
    // No organization at all — send to sign-up
    redirect("/auth/sign-up");
  }
  return { session, teamId };
}

/**
 * Verify the current user owns the given teamId.
 * Throws a 403 error if the teamId doesn't match the user's active organization.
 */
export async function authorizeTeam(teamId: string) {
  const { session, teamId: activeTeamId } = await requireTeam();
  if (teamId !== activeTeamId) {
    throw new Error("Unauthorized: team mismatch");
  }
  return { session, teamId: activeTeamId };
}
