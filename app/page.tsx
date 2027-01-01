import "@/components/LandingPage/landing.css"
import { getEarlyPrice } from "@/lib/earlyPrice";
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
import SearchDetails from "@/components/LandingPage/SearchDetails";
import { HOME_DESCRIPTION, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ description: HOME_DESCRIPTION, path: "/" });

// Rebuilt every 10 minutes, so the offer changes on its own on the day and the member count stays fresh
export const revalidate = 600;

export default async function LandingPage () {
	const offer = trialIsOn() ? offers.freeTrial : offers.firstMonth;
	const early = await getEarlyPrice();

	return (
		<main className="lp">
			<SearchDetails />
			<Header />
			<Hero offer={offer} early={early} />
			<TopicStrip />
			<Problem />
			<Steps />
			<StudyTools />
			<Subjects />
			<Pricing offer={offer} early={early} />
			<GrxndHunt offer={offer} />
			<FAQ offer={offer} />
			<FinalCta offer={offer} />
			<Footer />
		</main>
	)
}
