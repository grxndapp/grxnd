'use client'
import "@/components/LandingPage/landing.css"
import Hero from "@/components/LandingPage/Hero";
import FAQ from "@/components/LandingPage/FAQ";
import Footer from "@/components/LandingPage/Footer";
import StudyTools from "@/components/LandingPage/StudyTools";
import StudyDemo from "@/components/LandingPage/StudyDemo";
import Pricing from "@/components/LandingPage/Pricing";
import Header from "@/components/LandingPage/Header";
import Highlands from "@/components/LandingPage/Highlands";
import GrxndHunt from "@/components/LandingPage/GrxndHunt";

export default function LandingPage () {
	return (
		<main className="GrxndLandingRoot" id="grxnd-landing-top">
			<div className="GrxndLandingHeroBackdrop">
				<Highlands/>
				<Header/>
				<Hero/>
				<StudyDemo/>
			</div>
			<GrxndHunt />
			<StudyTools/>
			<Pricing/>
			<FAQ/>
			<Footer/>
		</main>
	)
}
