"use client";
import {useState} from "react";
import {Brand,links} from "./Brand";

export default function Header(){
  const [open,setOpen]=useState(false);
  return <header className="GrxndLandingHeader">
    <Brand/>
    <nav className="GrxndLandingNavigation" data-open={open} onClick={()=>setOpen(false)}>
      <a className="GrxndLandingHeaderLink" href="#grxnd-landing-demo">How it works</a><a className="GrxndLandingHeaderLink" href="#grxnd-landing-tools">Study tools</a><a className="GrxndLandingHeaderLink" href="#grxnd-landing-pricing">Pricing</a><a className="GrxndLandingHeaderLink" href="#grxnd-landing-faq">FAQ</a>
    </nav>
    <div className="GrxndLandingActionGroup"><a className="GrxndLandingHeaderLink" href={links.login}>Log in</a><a className="GrxndLandingCallToAction" href={links.signup}>Get started</a>
    <button type="button" className="GrxndLandingMenuToggle" aria-label="Toggle menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"×":"☰"}</button></div>
  </header>
}