import demoAccount from "@/data/demo-account.json";

/**
 * Whether an address is the demo account's, the one that signs in with a
 * password (see "The demo account" in docs/personalisation.md). The address is
 * in every visitor's copy of the site, and is no secret: the password is.
 */
export function isDemoEmail(email: string): boolean {
  return email.trim().toLowerCase() === demoAccount.email;
}
