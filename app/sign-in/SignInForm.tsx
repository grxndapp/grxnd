'use client'
import "@/styles/auth.css"
import { useEffect, useRef, useState } from "react"
import { GoogleIcon } from "@/components/Icons/Icon"
import { signIn } from "next-auth/react"
import { ChevronLeft, Lock, Mail, UserRound } from "lucide-react"
import { checkForNoExistingUser, createUserAccount, sendUserForgotPasswordEmail } from "../actions/user"
import { useRouter, useSearchParams } from "next/navigation"
import { referralChannels, studentTypes } from "./onboardingUtil"
import { AnimatePresence, motion } from "framer-motion"
import { useUser } from "@/hooks/useUser"
import { AuthButton, AuthField } from "./AuthControls"
import WelcomeScene from "./WelcomeScene"
import { useSceneLayout } from "./useSceneLayout"

type AuthStep = 'pre' | 'start' | 'onboarding-ch' | 'onboarding-st' | 'forgot' | 'reg' | 'login';

// How far into the flow each step is, so going back slides the other way.
const depth: Record<AuthStep, number> = { 'pre': 0, 'onboarding-ch': 1, 'onboarding-st': 2, 'start': 3, 'forgot': 4, 'reg': 4, 'login': 4 };

const choiceDelay = 450;
const TOO_MANY = "Too many tries. Wait 15 minutes, or reset your password.";

const slide = {
   enter: (direction: number) => ({ opacity: 0, x: direction * 26 }),
   show: { opacity: 1, x: 0, transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] as const } },
   leave: (direction: number) => ({ opacity: 0, x: direction * -18, transition: { duration: 0.11 } }),
};

export default function SignInForm() {
   const searchParams = useSearchParams();
   const { refreshUser } = useUser();
   const router = useRouter();

   const [emailInput, setEmailInput] = useState('');
   // Accounts are saved with a lowercase email, and phones often capitalise the first letter.
   const email = emailInput.trim().toLowerCase();
   const [name, setName] = useState('');
   const [password, setPassword] = useState('');
   const [password2, setPassword2] = useState('');

   const [referralChannel, setReferralChannel] = useState<string>("");
   const [studentType, setStudentType] = useState<string>("");
   const signingUp = referralChannel != "" && studentType != "";

   const [{ authStep, direction }, setPosition] = useState<{ authStep: AuthStep, direction: number }>({ authStep: 'pre', direction: 1 });
   const [error, setErrorState] = useState<{ id: number, message: string } | undefined>(undefined);
   const [forgotPasswordSent, setForgotPasswordSent] = useState(false);
   const [emailIsNew, setEmailIsNew] = useState(false);
   const [busy, setBusy] = useState(false);
   const [ducking, setDucking] = useState(false);

   const sceneRef = useSceneLayout();
   const choiceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
   useEffect(() => () => clearTimeout(choiceTimer.current), []);

   function setError (message: string | undefined) {
      setErrorState(last => message ? { id: (last?.id ?? 0) + 1, message } : undefined);
   }

   function go (next: AuthStep) {
      clearTimeout(choiceTimer.current);
      setError(undefined);
      setDucking(false);
      if (next == "forgot") setForgotPasswordSent(false);
      setPosition(({ authStep: from }) => ({ authStep: next, direction: depth[next] < depth[from] ? -1 : 1 }));
   }

   function back () {
      if (authStep == "onboarding-st") go("onboarding-ch");
      else if (authStep == "onboarding-ch") go("pre");
      else if (authStep == "start") go(signingUp ? "onboarding-st" : "pre");
      else go("start");
   }

   function haveAccount () {
      // They may have started signing up and come back, so forget those answers.
      setReferralChannel("");
      setStudentType("");
      go("start");
   }

   // Picking a card moves on by itself after a short pause, long enough to see it light up.
   function chooseChannel (channel: string) {
      setReferralChannel(channel);
      clearTimeout(choiceTimer.current);
      choiceTimer.current = setTimeout(() => go("onboarding-st"), choiceDelay);
   }

   function chooseStudentType (type: string) {
      setStudentType(type);
      clearTimeout(choiceTimer.current);
      choiceTimer.current = setTimeout(() => go(emailIsNew ? "reg" : "start"), choiceDelay);
   }

   function changeEmail (e: React.ChangeEvent<HTMLInputElement>) {
      setEmailInput(e.target.value);
      setEmailIsNew(false);
   }

   /** Runs a form's action with its button spinning until it's done. */
   const submit = (action: () => Promise<void>) => async (e: React.FormEvent) => {
      e.preventDefault();
      if (busy) return;
      setError(undefined);
      setBusy(true);
      try {
         await action();
      } catch {
         setError("Something went wrong. Please try again.");
      } finally {
         setBusy(false);
      }
   }

   async function handleGoogleSignup () {
      if (referralChannel && studentType) {
         const data = encodeURIComponent(JSON.stringify({ referralChannel, studentType }) );
         const secure = window.location.protocol === "https:" ? "; Secure" : "";
         document.cookie = `grxnd_signup=${data}; Path=/; Max-Age=1800; SameSite=Lax${secure}`;
      }

      await signIn("google", { callbackUrl: "/home" });
   }

   async function continueWithEmail () {
      if (email == "") return setError("Please enter an email");
      const noUserFoundStatus = await checkForNoExistingUser(email);
      if (noUserFoundStatus === "google-auth") {
         await handleGoogleSignup();
      } else if (noUserFoundStatus) {
         // Straight to the password once the two questions are answered, without asking for the email again.
         setEmailIsNew(true);
         go(signingUp ? "reg" : "onboarding-ch");
      } else {
         go("login");
      }
   }

   async function createAccount () {
      if (name.trim() == "") return setError("Please enter your name");
      if (password == "") return setError("Please enter a password");
      if (password.length < 8) return setError("Password must contain at least 8 characters");
      if (password2 !== password) return setError("Passwords do not match");

      const createAcc = await createUserAccount({ name, email, password, studentType, referralChannel, onboarded: false });
      if (!createAcc) return setError("Failed to create your account");
      if (createAcc == "google-auth") return handleGoogleSignup();
      if (await signInWithPassword()) router.push(searchParams.get("redirect") ? `/${searchParams.get("redirect")}` : '/home');
   }

   async function login () {
      if (password == "") return setError("Please enter a password");
      if (await signInWithPassword()) router.push('/home');
   }

   async function signInWithPassword () {
      const response = await signIn("credentials", { email, password, redirect: false });
      if (response?.error) {
         setError(response.error == "TOO_MANY_ATTEMPTS" ? TOO_MANY : "Incorrect Email or Password");
         return false;
      }
      const authenticated = await refreshUser();
      if (!authenticated) setError("We couldn't load your account. Please try again.");
      return authenticated;
   }

   async function sendForgotPasswordEmail () {
      if (email == "") return setError("Please enter an email");
      const sent = await sendUserForgotPasswordEmail(email);
      setForgotPasswordSent(sent);
      if (!sent) setError("We couldn't send that email. Check you typed the email you signed up with.");
   }

   const says = error ? "Hmm, try again!" : {
      'pre': "Hey there!",
      'onboarding-ch': "Nice to meet you!",
      'onboarding-st': "Tell me more!",
      'start': signingUp ? "Almost there!" : "Hi again!",
      'reg': "Last bit!",
      'login': "Good to see you!",
      'forgot': forgotPasswordSent ? "Check your inbox!" : "No worries!",
   }[authStep];

   // The book ducks behind the sheet while a password is being typed.
   const duck = { onFocus: () => setDucking(true), onBlur: () => setDucking(false) };

   const errorBox = error && (
      <div className="auth-error" key={error.id} role="alert">
         {error.message}
         {authStep == "login" && <button type="button" className="auth-link" onClick={() => go("forgot")}>Get a reset link</button>}
      </div>
   );
   const emailField = <AuthField label="Email" icon={<Mail size={20} />} type="email" name="email" autoComplete="email" autoCapitalize="none" value={emailInput} onChange={changeEmail} />;

   return (
      <div className="auth" ref={sceneRef} data-duck={ducking}>
         <WelcomeScene says={says} tiles={depth[authStep] < 3} />

         <div className="auth-sheet">
            <div className="auth-words">
               <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div key={authStep} custom={direction} variants={slide} initial="enter" animate="show" exit="leave">
                     {(authStep == "pre") && (
                        <div className="auth-step">
                           <Heading title="Welcome to Grxnd" sub="Lock in today. The Grxnd begins!" />
                           <AuthButton onClick={() => go("onboarding-ch")}>Get started</AuthButton>
                           <AuthButton kind="light" onClick={haveAccount}>I already have an account</AuthButton>
                        </div>
                     )}

                     {(authStep == "onboarding-ch") && (
                        <div className="auth-step">
                           <Heading title="How did you find Grxnd?" sub="How'd you find us, were you stalking?" />
                           <div className="auth-choices">
                              {referralChannels.map(({ channel, icon, label }) => (
                                 <button type="button" key={channel} className={`auth-choice ${channel}`} aria-pressed={referralChannel == channel} onClick={() => chooseChannel(channel)}>
                                    {icon}{label}
                                 </button>
                              ))}
                           </div>
                        </div>
                     )}

                     {(authStep == "onboarding-st") && (
                        <div className="auth-step">
                           <Heading title="What best describes you?" sub="Where do you study?" />
                           <div className="auth-choices">
                              {studentTypes.map(({ studentType: type, icon, label }) => (
                                 <button type="button" key={type} className="auth-choice" aria-pressed={studentType == type} onClick={() => chooseStudentType(type)}>
                                    {icon}{label}
                                 </button>
                              ))}
                           </div>
                        </div>
                     )}

                     {(authStep == "start") && (
                        <form className="auth-step" noValidate onSubmit={submit(continueWithEmail)}>
                           <Heading title={signingUp ? "Create your account" : "Welcome back!"} sub={signingUp ? "Choose how you want to sign up" : "Sign in to keep grinding"} />
                           {errorBox}
                           {emailField}
                           <AuthButton type="submit" busy={busy}>Continue with email</AuthButton>
                           <div className="auth-or">or</div>
                           <AuthButton kind="light" icon={<GoogleIcon size={18} />} onClick={handleGoogleSignup}>Continue with Google</AuthButton>
                           {!signingUp && <button type="button" className="auth-link" onClick={() => go("forgot")}>Forgot password?</button>}
                        </form>
                     )}

                     {(authStep == "forgot") && (forgotPasswordSent ? (
                        <div className="auth-step">
                           <Heading title="Check your email" />
                           <p className="auth-note">The reset password link has been sent to <b>{email}</b>. Please check your inbox and spam folders.</p>
                           <AuthButton onClick={() => go("start")}>Back to sign in</AuthButton>
                        </div>
                     ) : (
                        <form className="auth-step" noValidate onSubmit={submit(sendForgotPasswordEmail)}>
                           <Heading title="Reset your password" sub="Enter your email and we'll send you a link." />
                           {errorBox}
                           {emailField}
                           <AuthButton type="submit" busy={busy}>Send reset link</AuthButton>
                        </form>
                     ))}

                     {(authStep == "login") && (
                        <form className="auth-step" noValidate onSubmit={submit(login)}>
                           <Heading title="Enter your password" sub={email} />
                           {errorBox}
                           {/* Lets password managers match the password to the account. */}
                           <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
                           <AuthField label="Password" icon={<Lock size={20} />} type="password" name="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} {...duck} />
                           <AuthButton type="submit" busy={busy}>Sign in</AuthButton>
                           {!error && <button type="button" className="auth-link" onClick={() => go("forgot")}>Forgot password?</button>}
                        </form>
                     )}

                     {(authStep == "reg") && (
                        <form className="auth-step" noValidate onSubmit={submit(createAccount)}>
                           <Heading title="Create your account" sub={email} />
                           {errorBox}
                           <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
                           <AuthField label="Name" icon={<UserRound size={20} />} type="text" name="name" autoComplete="name" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
                           <AuthField label="Password" icon={<Lock size={20} />} type="password" name="new-password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} {...duck} />
                           <AuthField label="Password (again)" icon={<Lock size={20} />} type="password" name="new-password-again" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} {...duck} />
                           <AuthButton type="submit" busy={busy}>Create account</AuthButton>
                        </form>
                     )}
                  </motion.div>
               </AnimatePresence>
            </div>
         </div>

         {authStep != "pre" && <button type="button" className="auth-back" aria-label="Back" onClick={back}><ChevronLeft size={22} /></button>}
      </div>
   )
}

function Heading ({ title, sub }: { title: string, sub?: string }) {
   return (
      <div className="auth-heading">
         <h1>{title}</h1>
         {sub && <p>{sub}</p>}
      </div>
   )
}
