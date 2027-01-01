'use client'
import "./Header.css"
import { GrxndLogo } from "@/components/Icons/Icon"
import Link from "next/link"

export default function Header() {
   return (
      <div className="header">
         <div className="header-container">
            <Link className="app-icon" href="/" aria-label="Grxnd home">
               <GrxndLogo size={55} />
            </Link>
            <div className="header-items">
               <Link className="header-item" href="/pricing">Pricing</Link>
            </div>
         </div>
      </div>
   )
}
