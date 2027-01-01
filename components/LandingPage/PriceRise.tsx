import type { EarlyPrice } from "@/lib/earlyPrice";
import { Arrow } from "./Brand";

const gap = 16;
const pounds = (amount: number) => `£${amount.toFixed(2)}`;

/** One dot for every place at the early price. Filled dots are real members. */
function Places ({ places, members, perRow, screen }: { places: number, members: number | null, perRow: number, screen: "wide" | "small" }) {
   const rows = Math.ceil(places / perRow);
   const width = perRow * gap;
   const taken = members ?? 0;
   const fullRows = Math.floor(taken / perRow);
   const extra = taken % perRow;

   return <svg className={`lp-places lp-places-${screen}`} viewBox={`0 0 ${width} ${rows * gap}`} aria-hidden="true">
      <defs>
         {["free", "taken"].map(kind => <pattern key={kind} id={`lp-place-${kind}-${screen}`} width={gap} height={gap} patternUnits="userSpaceOnUse">
            <circle className={`lp-place-${kind}`} cx={gap / 2} cy={gap / 2} r="5.2" />
         </pattern>)}
      </defs>
      <rect width={width} height={rows * gap} fill={`url(#lp-place-free-${screen})`} />
      <rect width={width} height={fullRows * gap} fill={`url(#lp-place-taken-${screen})`} />
      <rect y={fullRows * gap} width={extra * gap} height={gap} fill={`url(#lp-place-taken-${screen})`} />
      {members !== null && <circle className="lp-place-yours" cx={extra * gap + gap / 2} cy={fullRows * gap + gap / 2} r="7" />}
   </svg>
}

export default function PriceRise ({ early }: { early: EarlyPrice }) {
   const { places, now, later, members, keepsPrice, showCountFrom } = early;
   const left = members === null ? null : places - members;
   const showCount = left !== null && members! >= showCountFrom;
   const extraPerYear = Math.round((later - now) * 12);

   return <div className="lp-rise" id="price-rise">
      <div>
         <h3>
            {showCount ? `${left} ${left === 1 ? "place" : "places"} left at ${pounds(now)}.` : `The first ${places} members pay ${pounds(now)} a month.`}
            <span>Then it’s {pounds(later)}.</span>
         </h3>
         <p>
            {keepsPrice
               ? `Join now and ${pounds(now)} a month stays your price for as long as you’re subscribed. `
               : ""}
            Once the {places} places are gone, it costs £{extraPerYear} more a year.
         </p>
      </div>
      <div className="lp-rise-prices">
         <p><strong>{pounds(now)}</strong> a month now</p>
         <Arrow />
         <p><strong>{pounds(later)}</strong> after {places} members</p>
      </div>
      <div className="lp-rise-board">
         <Places places={places} members={members} perRow={50} screen="wide" />
         <Places places={places} members={members} perRow={25} screen="small" />
         <p className="lp-rise-key">
            {showCount && <span><i data-kind="taken" /> {members} joined</span>}
            {members !== null && <span><i data-kind="yours" /> This one could be yours</span>}
         </p>
      </div>
   </div>
}
