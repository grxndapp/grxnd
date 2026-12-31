import { FaApple } from "react-icons/fa";
import { GrxndLogo } from "../Icons/Icon";

export const links = {
   signup: "/sign-in",
   login: "/sign-in",
   appStore: "https://apps.apple.com/gb/app/grxnd/id6850541230",
};

export function Brand () {
   return <a className="lp-brand" href="/" aria-label="Grxnd home">
      <GrxndLogo size={34} /> Grxnd
   </a>
}

export function Arrow () {
   return <svg className="lp-arrow" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
}

export function Tick () {
   return <svg className="lp-tick" aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="11" fill="currentColor" opacity=".12" /><path d="m6.5 11.4 3 3 6-6.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

export function AppStoreLink () {
   return <a className="lp-button lp-button-light" href={links.appStore} target="_blank" rel="noopener noreferrer">
      <FaApple size={20} aria-hidden="true" /> Get the iPhone app
   </a>
}
