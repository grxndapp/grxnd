'use client'
import "./settings.css"
import { ChevronRight, CreditCard, KeyRound, LogOut, Palette, Pencil, Trash2, UserRoundCog } from 'lucide-react';
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import { formatMilliseconds } from '@/utils/date';
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import { ProfileCharacter } from '@/components/Character/Character';
import { useCharacterPicker } from '@/components/Character/CharacterPicker';

type SettingsPageProps = {
   user: UserDetails;
}

const manageBillingLink = "https://billing.stripe.com/p/login/aFa7sL5wx17hfb34lSaR200"

// The app's Account tab has the same layout: src/app/(tabs)/account.tsx.
export default function SettingsPage ({ user }: SettingsPageProps) {
   const router = useRouter();
   const openPicker = useCharacterPicker();

   return (
      <AppWrapper>
         <div className="settings">
            <h1 className="accent-color-gradient-dark-text">Account Settings</h1>
            <div className="settings-columns">
               <div className="card settings-profile">
                  <button className="settings-character" aria-label="Edit your character's colour" onClick={() => openPicker()}>
                     <ProfileCharacter size={150} />
                  </button>
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                  <p className="joined">Joined {formatMilliseconds(new Date(user.createdAt).getTime(), true)}</p>
                  <button className="settings-colour accent-hover tiny-shadow" onClick={() => openPicker()}><Palette size={18} /> Edit Colour</button>
               </div>

               <div className="settings-sections">
                  <section>
                     <h3>Your account</h3>
                     <div className="card settings-rows">
                        <Row icon={<Pencil size={19} />} label="Name" value={user.name} onClick={() => router.push("/change-name")} />
                        {user.oauth_provider.includes("credentials") && (
                           <Row icon={<KeyRound size={19} />} label="Password" value="Change" onClick={() => router.push("/change-password")} />
                        )}
                        {user.user_role == "admin" && (
                           <Row icon={<UserRoundCog size={19} />} label="Admin Dashboard" onClick={() => router.push("/admin")} />
                        )}
                     </div>
                  </section>

                  <section>
                     <h3>Grxnd Pro</h3>
                     <div className="card settings-rows">
                        <Row
                           icon={<CreditCard size={19} />} label="Subscription" value={user.is_subscribed ? "Pro" : "Free"} highlight={user.is_subscribed}
                           href={`${manageBillingLink}?prefilled_email=${encodeURIComponent(user.email)}`}
                        />
                     </div>
                  </section>

                  <div className="settings-leave">
                     <button className="outline-black tiny-shadow" onClick={() => signOut()}><LogOut size={17} /> Log Out</button>
                     <button className="settings-delete" onClick={() => router.push("/delete-account")}><Trash2 size={16} /> Delete Account</button>
                  </div>
               </div>
            </div>
         </div>
      </AppWrapper>
   )
}

type RowProps = {
   icon: ReactNode;
   label: string;
   value?: string;
   /** Shows the value in blue. */
   highlight?: boolean;
   onClick?: () => void;
   /** Opens in a new tab, in place of onClick. */
   href?: string;
}

function Row ({ icon, label, value, highlight, onClick, href }: RowProps) {
   const body = <>
      <span className="settings-icon">{icon}</span>
      <b>{label}</b>
      <span className={`settings-value ${highlight ? "pro" : ""}`}>{value}</span>
      <ChevronRight size={19} />
   </>
   return href
      ? <a className="settings-row" href={href} target="_blank" rel="noopener noreferrer">{body}</a>
      : <button className="settings-row" onClick={onClick}>{body}</button>
}
