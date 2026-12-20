'use client'
import './BackpackBreadcrumb.css'
import { Backpack, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';

type BackpackBreadcrumbProps = {
   links: { label: string | React.ReactNode; link: string; }[]
   startingBackpack?: boolean;
   startingHome?: boolean;
}

export default function BackpackBreadcrumb ({ links, startingBackpack, startingHome }: BackpackBreadcrumbProps) {
   const breadcrumbClassname = "breadcrumb-item text-xxs accent-color bold-500";
   const breadcrumbIconSize = 16

   return (
      <div className='backpack-breadcrumb'>
         <div className="backpack-breadcrumb-container">
            {links.length == 0 && (
               <ChevronLeft size={breadcrumbIconSize+4} />
            )}
            {startingHome && (
               <Link href="/home" className='box fit'>
                  <div className={breadcrumbClassname}>
                     <Home size={breadcrumbIconSize} /> Home
                  </div>
               </Link>
            )}
            {startingBackpack && (
               <Link href="/backpack" className='box fit'>
                  <div className={breadcrumbClassname}>
                     <Backpack size={breadcrumbIconSize} /> Backpack
                  </div>
               </Link>
            )}
            {(links.length > 0 && (startingHome || startingBackpack)) && (
               <ChevronRight size={breadcrumbIconSize} />
            )}
            {links.map((fullLink, index) => (
               <EmptyEl key={fullLink.link}>
                  <Link href={fullLink.link} className='box fit'>
                     <div className={breadcrumbClassname}>
                        {fullLink.label}
                     </div>
                  </Link>
                  {links.length-1 !== index && ( <ChevronRight size={breadcrumbIconSize} /> )}
               </EmptyEl>
            ))}
         </div>
      </div>
   )
}

function EmptyEl ({ children }: { children: React.ReactNode }) {
   return <>{children}</>
}
