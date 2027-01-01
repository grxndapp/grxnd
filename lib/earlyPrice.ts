import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { and, count, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

/**
 * The £3.99 price for the first members, shown on the landing page. Change anything about it here.
 * This only changes what the page says. The price people pay is set in Stripe and App Store Connect.
 * The number of members is always the real one: UK law bans made-up scarcity.
 */
export const EARLY_PRICE = {
   /** false takes it off the landing page. */
   on: true,
   /** How many members get the early price. */
   places: 500,
   now: 3.99,
   later: 5.99,
   /** true promises that people who join now keep the early price for as long as they stay subscribed. */
   keepsPrice: true,
   /** The page says how many have joined and how many places are left from this many members. */
   showCountFrom: 1,
};

export type EarlyPrice = typeof EARLY_PRICE & {
   /** null when the database couldn't be reached. */
   members: number | null;
};

/** Paying members, free trials included. The same people as "paying" in /admin/stats: no gifts and no admins. */
const countMembers = unstable_cache(async () => {
   const [row] = await db.select({ members: count() }).from(usersTable).where(and(
      eq(usersTable.is_subscribed, true),
      isNotNull(usersTable.subscribedAt),
      isNull(usersTable.subscriptionEndedAt),
      sql`coalesce(${usersTable.user_role}, 'user') = 'user'`,
   ));
   return row.members;
}, ["early-price-members"], { revalidate: 300 });

/** null when there is nothing to show: it's switched off, or every place has gone. */
export async function getEarlyPrice (): Promise<EarlyPrice | null> {
   if (!EARLY_PRICE.on) return null;
   const members = await countMembers().catch(error => {
      console.error("Couldn't count members for the landing page", error);
      return null;
   });
   if (members !== null && members >= EARLY_PRICE.places) return null;
   return { ...EARLY_PRICE, members };
}
