'use client'
import "@/components/PlayerLeaderboard/PlayerLeaderboard.css";
import { useState } from "react";
import { Crown, Medal, UserRoundCog } from "lucide-react";
import { useModal } from "@/components/Modal/ModalContext";
import { HomePageCardStyles } from "@/styles-extra/styles";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import Card from "@/components/Card/Card";
import Spacing from "@/components/Spacing/Spacing";

export type LeaderboardPlayer = {
   userid: string;
   name: string | null;
   email: string | null;
   score: number;
}

const PAGE_SIZE = 50;
const tiers = ["first", "second", "third"];
const formatScore = (score: number) => new Intl.NumberFormat("en-GB").format(score);

export default function LeaderboardPage ({ players }: { players: LeaderboardPlayer[] }) {
   const { showModal } = useModal();
   const [search, setSearch] = useState("");
   const [shown, setShown] = useState(PAGE_SIZE);

   const ranked = players.map((player, index) => ({ ...player, rank: index + 1 }));
   const query = search.trim().toLowerCase();
   const rows = ranked
      .filter(player => `${player.name ?? ""} ${player.email ?? ""}`.toLowerCase().includes(query));

   function openPlayer (player: LeaderboardPlayer) {
      showModal({
         content: (
            <div className="box full pd-2 pdx-2">
               <div className="text-ml full bold-600 accent-color">{player.name}</div>
               <div className="text-xxs full grey-5 pd-05">{player.email}</div>
               <div className="text-xxs full"><b>Points:</b> {formatScore(player.score)}</div>
            </div>
         )
      })
   }

   return (
      <AppWrapper>
         <BackpackBreadcrumb links={[ { label: <><UserRoundCog size={17} /> Admin Dashboard</>, link: "/admin" } ]} />

         <div className="box full pd-1">
            <div className="text-xxl bold-700 full accent-color-gradient-dark-text">Leaderboard</div>
            <div className="text-xs full">Everyone's scores</div>
            <Spacing />

            <div className="box full pd-05 dfb wrap gap-10">
               <Card styles={HomePageCardStyles}>
                  <div className="text-xxs full">All Users</div>
                  <div className="text-xxl bold-700 full accent-color">{formatScore(players.length)}</div>
               </Card>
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
                     {query ? "No users found" : "No users yet"}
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
                        </div>
                        <div className="weekly-board__subtitle text-t" style={{ overflowWrap: "anywhere" }}>
                           {player.email}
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
