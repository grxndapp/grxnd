"use client"
import { useUser } from "@/hooks/useUser";
import { GrxndHuntUserStatus } from "@/types/global2";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { addGrxndHuntAnswers } from "../actions/grxndHuntGiveaway";
import { useModal } from "@/components/Modal/ModalContext";
import { HomePageCardStyles, MakeStudyPlanCtaCardStyles } from "@/styles-extra/styles";
import { useRouter } from "next/navigation";
import { ArrowRight, Pointer } from "lucide-react";
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import LoadingPage from "./loading";
import Spacing from "@/components/Spacing/Spacing";
import Link from "next/link";
import GiveawayCountdown from "@/components/GiveawayCountdown/GiveawayCountdown";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import Card from "@/components/Card/Card";

type GiveawayPageProps = {
   userGiveawayStatus: Pick<GrxndHuntUserStatus, "triesLeft" | "answers">;
}

function checkStringError (text: string) {
   return (text.replaceAll(" ", "").replaceAll("-", "").replaceAll("_", "").trim() === "");
}

export default function GiveawayPage ({ userGiveawayStatus }: GiveawayPageProps) {
   const { user, userPersonality } = useUser();
   const { showModal } = useModal();
   const { answers } = userGiveawayStatus

   const [triesLeft, setTriesLeft] = useState(userGiveawayStatus.triesLeft);
   const [previousAnswers, setPreviousAnswers] = useState<string[]>(() => {
      const values = answers?.trim().split(/\s+/) ?? [];
      const submissions: string[] = [];
      for (let i = 0; i + 4 < values.length; i += 5) {
         submissions.push(values.slice(i + 1, i + 5).join(" "));
      }
      return submissions;
   });

   const [instagramUser, setInstagramUser] = useState("");
   const [firstWord, setFirstWord] = useState("");
   const [secondWord, setSecondWord] = useState("");
   const [thirdWord, setThirdWord] = useState("");
   const [fourthCode, setFourthCode] = useState("");

   const EXPIRY_DATE = Date.parse("2027-01-01T12:00:00Z");

   const [giveawayOver, setGiveawayOver] = useState(false);
   useEffect(() => {
      const remaining = EXPIRY_DATE - Date.now();

      if (remaining <= 0) {
         setGiveawayOver(true);
         return;
      }

      const timer = setTimeout(() => {
         setGiveawayOver(true);
      }, remaining);

      return () => clearTimeout(timer);
   }, []);

   function isGiveawayOver () {
      return Date.now() >= Date.parse("2027-01-01T12:00:00Z");
   }

   async function handleSubmitAnswers (callback: Function) {
      if (isGiveawayOver()) {
         toast.error("The Grxnd Hunt is Over");
         callback();
         return;
      }
      if (triesLeft < 1) {
         toast.error("You do not have enough tries");
         callback();
         return;
      }
      if (checkStringError(instagramUser)) {
         toast.error("Please enter your instagram user");
         callback();
         return;
      }
      if (checkStringError(firstWord)) {
         toast.error("Please enter the first word");
         callback();
         return;
      }
      if (checkStringError(secondWord)) {
         toast.error("Please enter the second word");
         callback();
         return;
      }
      if (checkStringError(thirdWord)) {
         toast.error("Please enter the third word");
         callback();
         return;
      }
      if (checkStringError(fourthCode)) {
         toast.error("Please enter the fourth code");
         callback();
         return;
      }

      try {
         const updated = await addGrxndHuntAnswers({ instagramUser, firstWord, secondWord, thirdWord, fourthCode });
         if (updated) {
            setTriesLeft(prev => (prev < 1 ? 0 : prev-1));
            setPreviousAnswers(prev => ([
               ...prev, `${firstWord} ${secondWord} ${thirdWord} ${fourthCode}`.toUpperCase()
            ]))
            showModal({
               content: <div className="box pd-2 pdx-2 dfb column gap-5">
                  <div className="text-xl full text-center bold-700 accent-color-gradient-dark-text">Submission received! 🎉</div>
                  <div className="text-sm full text-center">Your answers have been recorded.</div>
                  <div className="text-sm full text-center">If you're one of our two £100 winners, we'll contact you via email and Instagram.</div>
                  <div className="text-sm full text-center">Keep an eye on your inbox!</div>
               </div>
            })
         } else {
            toast.error("Failed to send your submission to Grxnd. Please try again later.")
         }
      } catch (err) {
         toast.error("An unexpected error occurred");
      } finally {
         callback();
      }
   }

   if (!user) return <LoadingPage />;
   if (!userPersonality) return <LoadingPage />;

   return (
      <AppWrapper>
         <div className="box full dfb column align-center no-select">
            {giveawayOver || isGiveawayOver() ? (<>
               <div className="text-b bold-700 full text-center accent-color-gradient-dark-text">The Grxnd Hunt is Over!</div>
               <div className="text-sm pd-15 full text-center">
                  Go to{" "}
                  <Link 
                     href="https://instagram.com/grxndapp" target="_blank"
                     style={{ display: "inline-flex" }}
                     className="box accent-color"
                  ><strong>@grxndapp</strong></Link>{" "}
                  on Instagram to see who won
               </div>
               <div className="text-s full text-center bold-600">NEXT GIVEAWAY COMING SOON</div>
               <Spacing />
            </>) : (<>
               <div className="text-b bold-700 full text-center accent-color-gradient-dark-text">Grxnd Hunt</div>
               <div className="text-s full text-center">YOU ONLY HAVE <b className="accent-color">3 TRIES</b> TO GET IT RIGHT</div>
               <Link
                  className="text-s fit text-center cursor-pointer accent-color bold-600 pd-05 dfb wrap gap-5 align-center justify-center"
                  href={"/#grxnd-landing-hunt"}
               >
                  <div className="text-s full text-center cursor-pointer accent-color bold-600 pd-05 dfb wrap gap-5 align-center justify-center">
                     Click to view eligibility <Pointer size={17} />
                  </div>
               </Link>
               <div className="text-xs full text-center bold-600">Ends on 1st January 2027 @ 12pm</div>
               <GiveawayCountdown endsAt="2027-01-01T12:00:00Z" />
               <Spacing />

               <div className="box full dfb column align-center gap-40 mw-700 mb-2">
                  {(triesLeft == 0) && (
                     <Card styles={{ ...HomePageCardStyles, maxWidth: "none" }}>
                        <div className="box full dfb column gap-5">
                           <div className="text-m bold-700 full">You've used all 3 attempts! 🔒</div>
                           <div className="text-xs full">{user.name}, your answers are locked in. Now we wait.</div>
                           <div className="text-xs full">Keep an eye on your email and Instagram to find out if you're one of our two £100 winners.</div>
                           <div className="text-xs full">Good luck!</div>
                        </div>
                     </Card>
                  )}
               </div>

               <div className="box full dfb column align-center gap-40 mw-700">
                  {previousAnswers.length > 0 && (<>
                     <Card styles={{ ...HomePageCardStyles, maxWidth: "none" }}>
                        <div className="box full dfb column gap-5">
                           <div className="text-m bold-700 full accent-color-gradient-dark-text">Your Previous Answers</div>
                           <div className="text-xs full">{user.name}, these are your previous answers. How's it going?</div>
                           <div className="box full dfb column">
                              {previousAnswers.map((answer, index) => (
                                 <div key={index} className="text-xs full">
                                    <b>Answer {index+1}:</b> {answer}
                                 </div>
                              ))}
                           </div>
                        </div>
                     </Card>
                  </>)}

                  {triesLeft > 0 && (<>
                     <div className="box full dfb column gap-5">
                        <div className="text-s bold-600">Your Instagram Handle</div>
                        <div className="text-xs">Please make sure you enter the right user!</div>
                        <div className="text-xs">We'll use your Instagram handle to contact you if you win.</div>
                        <input
                           type="text" className="s pd-15 full pdx-2 radius-20"
                           placeholder="@instagram user"
                           value={instagramUser} onChange={e => setInstagramUser(e.target.value)}
                        />
                     </div>

                     <div className="box full dfb column gap-5">
                        <div className="text-s bold-600">First Word</div>
                        <div className="text-xs">You should know this already if you're here 😂</div>
                        <input
                           type="text" className="s pd-15 full pdx-2 radius-20"
                           placeholder="IDK"
                           value={firstWord} onChange={e => setFirstWord(e.target.value)}
                        />
                        <div className="text-xxxs">3 Letters</div>
                     </div>

                     <div className="box full dfb column gap-5">
                        <div className="text-s bold-600">Second Word</div>
                        <div className="text-xs">If you're not too lazy you'd get this one, dead easy 👍</div>
                        <input
                           type="text" className="s pd-15 full pdx-2 radius-20"
                           placeholder="67 67 67"
                           value={secondWord} onChange={e => setSecondWord(e.target.value)}
                        />
                     </div>

                     <div className="box full dfb column gap-5">
                        <div className="text-s bold-600">Third Word</div>
                        <div className="text-xs">This one is obvious but tricky 😁</div>
                        <input
                           type="text" className="s pd-15 full pdx-2 radius-20"
                           placeholder="HINT:" maxLength={6}
                           value={thirdWord} onChange={e => setThirdWord(e.target.value)}
                        />
                        <div className="text-xxxs">Only 6 Letters</div>
                     </div>

                     <div className="box full dfb column gap-5">
                        <div className="text-s bold-600">Fourth Code</div>
                        <div className="text-xs">Only grinders will actually find this one, Grxnd 3,500 😉</div>
                        <input
                           type="text" className="s pd-15 full pdx-2 radius-20"
                           placeholder="0000" maxLength={4}
                           value={fourthCode} onChange={e => setFourthCode(e.target.value)}
                        />
                     </div>

                     <div className="box full dfb column gap-5">
                        <div className="text-xxs pd-05 full text-center">
                           If any of your answers have spaces, they're wrong including your instagram user
                        </div>
                        <AwaitButton 
                           className="xs pd-15 full accent-hover radius-20"
                           disabled={triesLeft === 0}
                           onClick={handleSubmitAnswers}
                        >
                           <div className="box full dfb column">
                              <div className="text-xs full text-center bold-600">Submit Answers</div>
                              <div className="text-xxxs full text-center">{triesLeft} tries left</div>
                           </div>
                        </AwaitButton>
                     </div>
                  </>)}

               </div>
            </>)}

            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}

export function ViewGiveawayCard () {
   const router = useRouter();
   return (
      <Card styles={MakeStudyPlanCtaCardStyles}>
         <div className="box full dfb align-center gap-10 pd-05">
            <div className="box full dfb column">
               <div className="text-ml bold-700 full accent-color-gradient-dark-text">Grxnd Hunt💲</div>
               <div className="text-xs full">
                  Solve clues, use hints and answer riddles to win <b className="accent-color">£100</b>
               </div>
               <div className="text-xs full">
                  Ends on the <b>1st January 2027, 12pm</b>
               </div>
            </div>
         </div>
         <div className="box full mt-05 pd-05">
            <button className="xxs pd-15 full accent-hover radius-20" onClick={() => router.push("/giveaway")}>
               Let's Go <ArrowRight size={18} />
            </button>
         </div>
      </Card>
   )
}