"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Menu, X } from "lucide-react";
import { Brand, links } from "./Brand";

const sections = [
   ["How it works", "/#how-it-works"],
   ["Grxnd Tutor", "/#tutor"],
   ["Subjects", "/#subjects"],
   ["Pricing", "/#pricing"],
   ["FAQ", "/#faq"],
   ["Blog", "/blog"],
];

export default function Header () {
   const [open, setOpen] = useState(false);
   const { data: session } = useSession();

   return <header className="lp-header">
      <div className="lp-header-row">
         <Brand />
         <nav className="lp-nav" id="lp-nav" data-open={open} aria-label="Main" onClick={() => setOpen(false)}>
            {sections.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
            {!session?.user && <a className="lp-nav-login" href={links.login}>Log in</a>}
         </nav>
         <div className="lp-header-actions">
            {session?.user
               ? <a className="lp-button lp-button-small" href="/home">Open Grxnd</a>
               : <>
                  <a className="lp-login" href={links.login}>Log in</a>
                  <a className="lp-button lp-button-small" href={links.signup}>Get started</a>
               </>}
            <button type="button" className="lp-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="lp-nav" onClick={() => setOpen(!open)}>
               {open ? <X size={22} /> : <Menu size={22} />}
            </button>
         </div>
      </div>
   </header>
}
