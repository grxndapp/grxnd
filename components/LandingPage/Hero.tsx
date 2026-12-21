'use client'
import { useSession } from "next-auth/react";
import { Arrow, links } from "./Brand";
import { CustomIcon } from "../Icons/Icon";

export default function Hero() {
  const { data: session } = useSession();

  return <div className="GrxndLandingHeroContent">
    <div className="GrxndLandingScotlandBadge">
      <svg className="GrxndLandingSaltire" width="21" height="14" viewBox="0 0 21 14" aria-hidden="true">
        <rect width="21" height="14" rx="2" fill="#2878de" />
        <path stroke="white" strokeWidth="2.5" d="M1 1l19 12M20 1L1 13" />
      </svg>
      Built for students in Scotland
    </div>
    
    <h1 className="GrxndLandingHeroTitle">
      Know what to study.<br /><span className="GrxndLandingHeroEmphasis">Feel exam ready.<svg className="GrxndLandingHeroUnderline" viewBox="0 0 300 18" aria-hidden="true"><path fill="#ffca44" d="M2 15Q119 -10 291 7Q305 10 293 13Q147 3 4 18Z" /></svg></span>
    </h1>

    <p className="GrxndLandingHeroDescription">
      Grxnd turns your notes into a daily study plan, quizzes and flashcards, so you always know what to work on next.
    </p>
    
    <div className="GrxndLandingActionGroup">
      {session?.user ? <>
        <a className="GrxndLandingCallToAction" href={'/home'}>
          <CustomIcon url={session.user.image!} size={17} round /> Continue <Arrow />
        </a>
      </> : <>
        <a className="GrxndLandingCallToAction" href={links.signup}>
          Start studying <Arrow />
        </a>
      </>}
      <a className="GrxndLandingCallToAction GrxndLandingDemoLink" href="#grxnd-landing-demo">
        <svg className="GrxndLandingPlayIcon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path fill="currentColor" d="M3 2Q3 0 5 1L15 7Q16 8 15 9L5 15Q3 16 3 14Z" />
        </svg>
        Try the demo
      </a>
    </div>
  </div>
}