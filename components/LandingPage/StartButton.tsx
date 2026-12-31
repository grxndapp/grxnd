'use client'
import { useSession } from "next-auth/react";
import { Arrow, links } from "./Brand";

/** The main button. People who are already signed in go straight back to studying. */
export default function StartButton ({ label }: { label: string }) {
   const { data: session } = useSession();
   return session?.user
      ? <a className="lp-button" href="/home">Continue studying <Arrow /></a>
      : <a className="lp-button" href={links.signup}>{label} <Arrow /></a>
}
