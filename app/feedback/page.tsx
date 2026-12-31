'use client'
import "@/components/LandingPage/landing.css"
import { useEffect, useState } from "react";
import { Mail, SendHorizontal } from "lucide-react";
import { useUser } from "@/hooks/useUser";
import { canSendFeedback, userCreateFeedback } from "../actions/feedback";
import { Arrow, links } from "@/components/LandingPage/Brand";
import { FeedbackLoader } from "@/components/Onboarding/GrxndOnboardingLoaders";
import Header from "@/components/LandingPage/Header";
import Footer from "@/components/LandingPage/Footer";
import AwaitButton from "@/components/AwaitButton/AwaitButton";

const maxLength = 500;
const email = "grxndapp@gmail.com";

export default function FeedbackPage () {
   return (
      <main className="lp lp-feedback">
         <Header />
         <section className="lp-feedback-hero">
            <div className="lp-wrap lp-feedback-grid">
               <div>
                  <h1>Help us make <em>Grxnd better.</em></h1>
                  <p className="lp-lead">Tell us what you like, what’s annoying you, or what you want next. We read every message.</p>
                  <a className="lp-feedback-email" href={`mailto:${email}`}><Mail size={20} /> {email}</a>
               </div>
               <div className="lp-feedback-card"><FeedbackCard /></div>
            </div>
         </section>
         <Footer />
      </main>
   )
}

function FeedbackCard () {
   const { user, authentication } = useUser();
   const [feedback, setFeedback] = useState("");
   const [sent, setSent] = useState(false);
   const [error, setError] = useState("");
   const [blocked, setBlocked] = useState("");
   const isPro = !!user?.is_subscribed;

   // Find out before they write anything, not after they press send
   useEffect(() => {
      if (!isPro) return;
      let current = true;
      canSendFeedback()
         .then(res => { if (current && !res.canSend) setBlocked(res.reason) })
         .catch(() => { /* sending checks again */ });
      return () => { current = false };
   }, [isPro]);

   const send = async (callback: Function) => {
      setError("");
      if (feedback.trim() === "") {
         setError("Write something first, then press send.");
         callback();
         return;
      }
      try {
         const res = await userCreateFeedback(feedback.trim());
         if (res.sent) setSent(true);
         else setError(res.error ?? "That didn’t send. Please try again.");
      } catch {
         setError("That didn’t send. Check your connection and try again.");
      }
      callback();
   }

   if (sent) return <>
      <FeedbackLoader size={150} className="lp-feedback-art" />
      <h2>Thanks, we’ve got it!</h2>
      <p>Your feedback helps us decide what to work on next.</p>
      <a className="lp-button" href="/home">Back to Grxnd <Arrow /></a>
   </>

   if (authentication === "unloaded" || authentication === "loading") return <p role="status">Loading…</p>

   if (!user) return <>
      <FeedbackLoader size={150} className="lp-feedback-art" />
      <h2>Log in to send feedback</h2>
      <p>The form is part of Grxnd Pro. Not a member? You can still email us.</p>
      <a className="lp-button" href={`${links.login}?redirect=feedback`}>Log in <Arrow /></a>
   </>

   if (!isPro || blocked) return <>
      <FeedbackLoader size={150} className="lp-feedback-art" />
      <h2>{blocked ? "Not just yet" : "Email us your feedback"}</h2>
      <p>{blocked ? `${blocked} If it can’t wait, email us.` : "The feedback form is part of Grxnd Pro, but anyone can email us."}</p>
      <a className="lp-button" href={`mailto:${email}?subject=Grxnd%20feedback`}><Mail size={19} /> Email us</a>
   </>

   return <>
      <label htmlFor="feedback">What’s on your mind{user.name ? `, ${user.name.split(" ")[0]}` : ""}?</label>
      <textarea
         id="feedback" value={feedback} maxLength={maxLength}
         placeholder="I’d love it if Grxnd could…"
         aria-describedby="feedback-help" aria-invalid={!!error}
         onChange={e => setFeedback(e.target.value)}
      />
      <div className="lp-feedback-meta" id="feedback-help"><span>You can send one message a week.</span><span>{feedback.length}/{maxLength}</span></div>
      {error && <p className="lp-feedback-error" role="alert">{error}</p>}
      <AwaitButton className="lp-button" onClick={send}>Send feedback <SendHorizontal size={18} /></AwaitButton>
   </>
}
