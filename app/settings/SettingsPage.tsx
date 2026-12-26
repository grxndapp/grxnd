'use client'
import { CircleCheck, CreditCard, KeyRound, LogOut, Pencil, Trash2, UserRoundCog } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react'
import { CustomIcon } from '@/components/Icons/Icon';
import { formatMilliseconds } from '@/utils/date';
import { useRouter } from 'next/navigation';
import { useModal } from '@/components/Modal/ModalContext';
import { toast } from 'sonner';
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import Spacing from '@/components/Spacing/Spacing'
import userDefaultImage from '@/public/user-def.png'
import Link from 'next/link';

type SettingsPageProps = {
   user: UserDetails;
}

export default function SettingsPage ({ user }: SettingsPageProps) {
   const router = useRouter();
   const { data: session, status } = useSession();
   const manageBillingLink = "https://billing.stripe.com/p/login/aFa7sL5wx17hfb34lSaR200"

   const credentialVerifier = (oauth_provider: string) => {
      if (oauth_provider == "nv-credentials") {
         return false;
      } else if (oauth_provider == "v-credentials") {
         return true;
      }
   }

   return (
      <AppWrapper>
         <div className="text-xl bold-700 full pd-2">
            Account Settings
         </div>
         <div className="box full pd-05">
            <CustomIcon url={session?.user?.image! || userDefaultImage.src} size={80} round />
         </div>
         <div className="text-m bold-500 full pd-05 mt-1">{user.name}</div>
         <div className="text-xs grey-5 full pd-05">{session?.user?.email}</div>
         <div className="text-xs grey-5 full pd-05">Joined <b className="accent-color">Grxnd</b> on {formatMilliseconds(new Date(user.createdAt).getTime(), true)}</div>

         {(user.user_role == "admin") && (<>
            <Spacing size={2} />
            <div className="text-l bold-700 full gap-7">Admin Panel</div>
            <div className="text-xs full pd-1 mb-1">Click below to see admin dashboard and <b className="accent-color">Grxnd</b> information</div>
            <button className="xxs full mw-400 pd-15 radius-20 accent-hover tiny-shadow" onClick={() => router.push("/admin")}><UserRoundCog size={17} /> Admin Dashboard</button>
         </>)}

         <Spacing size={3} />
         <div className="text-l bold-700 full gap-7">Change Name</div>
         <div className="text-xs full pd-1 mb-1">Change the name you see around <b className="accent-color">Grxnd</b></div>
         <button className="xxs full mw-400 pd-15 radius-20 accent-hover tiny-shadow" onClick={() => router.push("/change-name")}><Pencil size={17} /> Edit Name</button>

         {(status === "authenticated") && (<>
            <Spacing size={3} />
            <div className="text-l bold-700 full gap-7">Manage Subscription</div>
            <div className="text-xs full pd-1 mb-1">Switch plans, manage, renew and cancel your <b className="accent-color">Grxnd</b> subscription</div>
            <Link href={`${manageBillingLink}?prefilled_email=${user.email}`} style={{display:"block",width:"100%"}} target="_blank">
               <button className="xxs full mw-400 pd-15 radius-20 accent-hover tiny-shadow"><CreditCard size={17} /> Manage Billing</button>
            </Link>
         </>)}

         {(user.oauth_provider.includes("credentials")) && (<>
            <Spacing size={3} />
            <div className="text-l bold-700 full gap-7">Change Password</div>
            <div className="text-xs full pd-1 mb-1">Change your password frequently to keep account security</div>
            <button className="xxs full mw-400 pd-15 radius-20 accent-hover tiny-shadow" onClick={() => router.push("/change-password")}><KeyRound size={17} /> Change</button>

            {/* {(credentialVerifier(user.oauth_provider)) ? (<>
               <Spacing size={3} />
               <div className="text-l bold-700 full gap-7 success">Account Verified</div>
               <div className="text-xs full pd-1 mb-1">Your email has been verified</div>
            </>) : (<>
               <Spacing size={3} />
               <div className="text-l bold-700 full gap-7">Account Not Verified</div>
               <div className="text-xs full pd-1 mb-1">
                  Verify your email on the Grxnd App for full human verification
               </div>
               <button className="xxs full mw-400 pd-11 tiny-shadow" onClick={sendVerificationEmail}>
                  <CircleCheck size={17} /> Verify Account
               </button>
            </>)} */}
         </>)}

         <Spacing size={3} />
         <div className="text-l bold-700 full gap-7">Account Privacy</div>
         <div className="text-xs full pd-1 mb-1">
            This is a permanent action and will delete all your existing data on the Grxnd App
         </div>
         <button className="xxs full delete pd-15 radius-20 mw-400 tiny-shadow" onClick={() => router.push("/delete-account")}>
            <Trash2 size={17} /> Delete Account
         </button>
         
         <Spacing size={2} />
         <button className="xxs full mw-400 grey pd-15 radius-20 tiny-shadow" onClick={() => signOut()}>
            <LogOut size={17} /> Log Out   
         </button>

         <Spacing size={5} />
      </AppWrapper>
   )
}
