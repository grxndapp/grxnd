'use client'
import { GrxndLogo } from "../Icons/Icon";

export const links = { signup: "/sign-in", login: "/sign-in" };

export function Brand(){
  return <a className="GrxndLandingBrandLink" href="#grxnd-landing-top">
    <GrxndLogo size={35} /> Grxnd
  </a>
}
export function Arrow(){return <svg className="GrxndLandingArrowIcon" aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h17m-7 -7 7 7 -7 7"/></svg>}