'use client'
import "@/components/PlayerLeaderboard/PlayerLeaderboard.css";
import { useState } from "react";
import { Crown, Gift, Medal, UserRoundCog } from "lucide-react";
import { useModal } from "@/components/Modal/ModalContext";
import { pluralSuffixer } from "@/lib/str";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { formatMilliseconds } from "@/utils/date";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import Card from "@/components/Card/Card";
import Selections from "@/components/Selections/Selections";
import Spacing from "@/components/Spacing/Spacing";

export type LeaderboardPlayer = {
   userid: string;
   name: string | null;
   email: string | null;
   score: number;
   /** Everything they typed in the giveaway: Instagram username, then the four answers, for each try. */
   giveawayAnswers: string | null;
   giveawayTriesLeft: number | null;
   giveawayCompletedAt: string | null;
}

const PAGE_SIZE = 50;
const views = ["All Scores", "Completed Giveaway"];
const tiers = ["first", "second", "third"];
const formatScore = (score: number) => new Intl.NumberFormat("en-GB").format(score);
const formatTime = (date: string) => formatMilliseconds(new Date(date).getTime());

function giveawayStatus (player: LeaderboardPlayer) {
   if (player.giveawayCompletedAt) return `Completed ${formatTime(player.giveawayCompletedAt)}`;
   // A row is made as soon as someone opens the giveaway page, so only count them once they've answered.
   if (!player.giveawayAnswers) return "Not entered";
   return `Tried, not solved (${player.giveawayTriesLeft} ${player.giveawayTriesLeft === 1 ? "try" : "tries"} left)`;
}

export default function LeaderboardPage ({ players }: { players: LeaderboardPlayer[] }) {
   const { showModal } = useModal();
   const [view, setView] = useState(0);
   const [search, setSearch] = useState("");
   const [shown, setShown] = useState(PAGE_SIZE);

   const ranked = players.map((player, index) => ({ ...player, rank: index + 1 }));
   const completed = ranked
      .filter(player => player.giveawayCompletedAt)
      .sort((a, b) => Date.parse(a.giveawayCompletedAt!) - Date.parse(b.giveawayCompletedAt!));
   const entered = players.filter(player => player.giveawayAnswers);

   const query = search.trim().toLowerCase();
   // In the giveaway view, the number is the order they finished in.
   const rows = (view === 0 ? ranked : completed.map((player, index) => ({ ...player, rank: index + 1 })))
      .filter(player => `${player.name ?? ""} ${player.email ?? ""}`.toLowerCase().includes(query));

   function openPlayer (player: LeaderboardPlayer) {
      showModal({
         content: (
            <div className="box full pd-2 pdx-2">
               <div className="text-ml full bold-600 accent-color">{player.name}</div>
               <div className="text-xxs full grey-5 pd-05">{player.email}</div>
               <div className="text-xxs full"><b>Points:</b> {formatScore(player.score)}</div>
               <Spacing />
               <div className="text-sm full bold-500">Giveaway</div>
               <div className="text-xxs full pd-05">{giveawayStatus(player)}</div>
               {player.giveawayAnswers && (<>
                  <div className="text-xxs full bold-600 mt-1">What they entered</div>
                  <div className="text-xxs full" style={{ overflowWrap: "anywhere" }}>{player.giveawayAnswers}</div>
                  <div className="text-xxxs full grey-5 pd-05">Each try starts with their Instagram username, then the four answers.</div>
               </>)}
            </div>
         )
      })
   }

   return (
      <AppWrapper>
         <BackpackBreadcrumb links={[ { label: <><UserRoundCog size={17} /> Admin Dashboard</>, link: "/admin" } ]} />

         <div className="box full pd-1">
            <div className="text-xxl bold-700 full accent-color-gradient-dark-text">Leaderboard</div>
            <div className="text-xs full">Everyone's scores and who has finished the giveaway</div>
            <Spacing />

            <div className="box full pd-05 dfb wrap gap-10">
               <Card styles={HomePageCardStyles}>
                  <div className="text-xxs full">All Users</div>
                  <div className="text-xxl bold-700 full accent-color">{formatScore(players.length)}</div>
               </Card>
               <Card styles={HomePageCardStyles}>
                  <div className="text-xxs full">Completed the Giveaway</div>
                  <div className="text-xxl bold-700 full accent-color">{formatScore(completed.length)}</div>
                  <div className="text-xxxs full">
                     out of <b className="accent-color">{formatScore(entered.length)}</b> {pluralSuffixer("user", entered.length)} who entered
                  </div>
               </Card>
            </div>

            <div className="box full pd-1">
               <Selections selections={views} onSelect={index => { setView(index); setShown(PAGE_SIZE); }} />
            </div>
            <div className="box full pd-05 mb-1">
               <input
                  type="text" className="xxs pd-13 pdx-2 full mw-400" placeholder="Search by name or email"
                  value={search} onChange={e => { setSearch(e.target.value); setShown(PAGE_SIZE); }}
               />
            </div>

            <section className="leaderboard">
               {rows.length === 0 && (
                  <div className="text-xs full pd-1">
                     {query ? "No users found" : view === 1 ? "Nobody has completed the giveaway yet" : "No users yet"}
                  </div>
               )}
               {rows.slice(0, shown).map(player => (
                  <article
                     key={player.userid}
                     className={`weekly-board__player weekly-board__player--${tiers[player.rank - 1] ?? "standard"}`}
                     style={{ cursor: "pointer" }}
                     onClick={() => openPlayer(player)}
                  >
                     <span className="weekly-board__rank">{String(player.rank).padStart(2, "0")}</span>
                     <div className="weekly-board__identity">
                        <div className="weekly-board__name-row">
                           <span className="weekly-board__name text-xs bold-700" style={{ width: "auto" }}>{player.name}</span>
                           {player.giveawayCompletedAt && <Gift size={17} style={{ flexShrink: 0 }} aria-label="Completed the giveaway" />}
                        </div>
                        <div className="weekly-board__subtitle text-t" style={{ overflowWrap: "anywhere" }}>
                           {view === 1 ? giveawayStatus(player) : player.email}
                        </div>
                     </div>
                     <div className="weekly-board__score">
                        <strong>{formatScore(player.score)}</strong>
                        <span>POINTS</span>
                     </div>
                     {player.rank <= 3 && (
                        <div className="weekly-board__award">
                           {player.rank === 1 ? <Crown size={21} /> : <Medal size={21} />}
                        </div>
                     )}
                  </article>
               ))}
            </section>

            {rows.length > shown && (
               <div className="box full pd-2">
                  <button className="xxs pd-13 pdx-2 outline-black radius-20" onClick={() => setShown(prev => prev + PAGE_SIZE)}>
                     Show More ({rows.length - shown} left)
                  </button>
               </div>
            )}
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}
