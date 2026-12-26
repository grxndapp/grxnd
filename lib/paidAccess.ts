import { sql } from "drizzle-orm";
import { usersTable } from "@/db/schemas";

/** They have a subscription that hasn't ended. Someone given Pro from the admin page doesn't. */
const isPaying = sql`(${usersTable.subscribedAt} is not null and ${usersTable.subscriptionEndedAt} is null)`;

/**
 * What to save on a user when a payment turns Pro on or off (Stripe or the App Store).
 * Renewals keep the first date. Subscribing again after it ended starts a new one.
 * The admin page's upgrade button doesn't use this, so gifts never look like subscriptions.
 */
export function paidAccess (access: boolean) {
   return access
      ? {
         is_subscribed: true,
         subscribedAt: sql`case when ${isPaying} then ${usersTable.subscribedAt} else now() end`,
         subscriptionEndedAt: null,
      }
      : {
         is_subscribed: false,
         subscriptionEndedAt: sql`case when ${isPaying} then now() else ${usersTable.subscriptionEndedAt} end`,
      };
}
