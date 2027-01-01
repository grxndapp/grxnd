"use client"
import "./AppWrapper.css"
import "@/styles/app.css"
import { ReactNode, RefObject } from 'react'
import { House, Menu, Paintbrush } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { ProfileCharacter } from '../Character/Character'
import { useCharacterPicker } from '../Character/CharacterPicker'
import { useModal } from "../Modal/ModalContext"
import Sidebar, { routes } from "../Sidebar/Sidebar"
import { usePrefetch } from "@/hooks/usePrefetch"
import { ThirdWordHint } from "../GiveawayHints/GiveawayHints"

const mainPages = [...routes.map(route => route.href), "/profile"];

type AppWrapperProps = {
   children: ReactNode;
   noSidebar?: boolean;
   noNavbar?: boolean;
   noAccountBar?: boolean;
   contentRef?: RefObject<any | null>;
}

export default function AppWrapper ({ children, noNavbar, contentRef, noAccountBar, noSidebar }: AppWrapperProps) {
   const router = useRouter();
   const pathname = usePathname();
   const openCharacterPicker = useCharacterPicker();
   const { showModal, close } = useModal();
   usePrefetch(mainPages);
   
   // function handleNavbarModal () {
   //    showModal({
   //       content: (
   //          <div className="box full pd-1 pdx-1">
   //             <div className="box full pd-15">
   //                <div className="box full pd-1 mb-1">
   //                   <CustomIcon url={session?.user?.image! || userDefaultImage.src} size={120} round />
   //                </div>
   //                <div className="text-l full dfb align-center wrap gap-5">
   //                   Hello, <span className="text-l bold-600 fit" style={{ wordBreak: "break-all" }}>{user?.name ?? session?.user?.name}</span>
   //                </div>

   //                <div className="box full dfb column pd-15">
   //                   <div className="text-xxs grey-5 full line-height-10">Your Points</div>
   //                   <div 
   //                      className="text-xxb full h-full bold-700 mb-1"
   //                      style={{
   //                         background: "linear-gradient(to bottom, var(--accent-color-70), var(--accent-color))",
   //                         backgroundClip: "text", color: "transparent"
   //                      }}
   //                   >
   //                      {formatNumber(score, { useCommas: true })}
   //                   </div>
   //                   <div 
   //                      className="text-xxs fit visible-link accent-color dfb align-center"
   //                      onClick={() => { router.push("/my-score"); close(); }}
   //                   >
   //                      My Score <ChevronRight size={17} />
   //                   </div>
   //                </div>
                  
   //                <div className="box full pd-1 dfb gap-20 wrap">
   //                   <button className="xxs pd-13 full mw-300 tiny-shadow" onClick={() => { router.push("/settings"); close() }}>
   //                      <UserRoundCog size={17} /> Account Settings
   //                   </button>
   //                </div>
   //             </div>
   //          </div>
   //       )
   //    })
   // }
   
   function handleMenuModal () {
      showModal({
         content: (
            <div className="box full pd-15 pdx-15 dfb column gap-10">
               <div className="text-xxl bold-600">Menu</div>
               <div className="box full dfb column gap-10">
                  {routes.map((route, index) => (
                     <div key={index} className="sidebar-item-mobile" onClick={() => { router.push(route.href); close(); }}>
                        {route.icon} {route.label}
                     </div>
                  ))}
               </div>
            </div>
         )
      })
   }
   
   function handleShowThirdWordHint () {
      showModal({
         content: <ThirdWordHint />
      })
   }

   return (
      <div className="app">
         {(!noSidebar) && (
            <Sidebar />
         )}
         <div className="content-container">
            <div className="content" ref={contentRef}>
               <div className="content-header">
                  <div className="account-bar-wrapper">
                     <div className="account-bar">
                        {!noNavbar ? (<>
                           <div className="box full dfb align-center gap-10 account-bar-mobile-items">
                              <div className="hamburger-menu-btn" onClick={() => {
                                 if (pathname == "/home") {
                                    handleShowThirdWordHint();
                                 } else {
                                    router.push("/home")
                                 }
                              }}>
                                 <House size={23} />
                              </div>
                              <div className="hamburger-menu-btn" onClick={handleMenuModal}>
                                 <Menu size={23} />
                              </div>
                           </div>
                        </>) : (
                           <div />
                        )}
                        {(!noAccountBar) && (
                           <button
                              type="button" className="account-image" aria-label={pathname == "/profile" ? "Change your colour" : "Your profile"}
                              onClick={() => pathname == "/profile" ? openCharacterPicker() : router.push("/profile")}
                           >
                              <ProfileCharacter size={50} />
                              {pathname == "/profile" && <span className="character-paint"><Paintbrush size={12} /></span>}
                           </button>
                        )}
                     </div>
                  </div>
               </div>
               <div className="content-wrapper-container">
                  <div className="content-wrapper">{children}</div>
               </div>
            </div>
         </div>
      </div>
   )
}