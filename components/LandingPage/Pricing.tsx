'use client'
import { links, Arrow } from "./Brand";
export default function Pricing() {
  return <section id="grxnd-landing-pricing" className="GrxndLandingContentSection GrxndLandingPricingSection">
    <span className="GrxndLandingSectionLabel">Pricing</span><h2 className="GrxndLandingSectionHeading">Your first month for 99p.</h2>
    <p className="GrxndLandingPricingDescription">Then £3.99 a month. Get your study plan, revision tools and Grxnd Tutor together.</p>
    <a className="GrxndLandingCallToAction" href={links.signup}>Get started for 99p <Arrow /></a>
  </section>
}