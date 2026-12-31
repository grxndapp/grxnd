import "@/components/LandingPage/landing.css"
import { trialIsOn } from "@/lib/proOffer";
import { offers } from "@/components/LandingPage/offer";
import Header from "@/components/LandingPage/Header";
import Hero from "@/components/LandingPage/Hero";
import TopicStrip from "@/components/LandingPage/TopicStrip";
import Problem from "@/components/LandingPage/Problem";
import Steps from "@/components/LandingPage/Steps";
import StudyTools from "@/components/LandingPage/StudyTools";
import Subjects from "@/components/LandingPage/Subjects";
import Pricing from "@/components/LandingPage/Pricing";
import GrxndHunt from "@/components/LandingPage/GrxndHunt";
import FAQ from "@/components/LandingPage/FAQ";
import FinalCta from "@/components/LandingPage/FinalCta";
import Footer from "@/components/LandingPage/Footer";

// Rebuilt every 10 minutes, so the offer changes on its own on the day
export const revalidate = 600;

export default function LandingPage () {
	const offer = trialIsOn() ? offers.freeTrial : offers.firstMonth;

	return (
		<main className="lp">
			<Header />
			<Hero offer={offer} />
			<TopicStrip />
			<Problem />
			<Steps />
			<StudyTools />
			<Subjects />
			<Pricing offer={offer} />
			<GrxndHunt offer={offer} />
			<FAQ offer={offer} />
			<FinalCta offer={offer} />
			<Footer />
		</main>
	)
}
