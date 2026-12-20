'use client'
import { titleCase } from '@/lib/str';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { Home } from 'lucide-react';
import AppWrapper from '../AppWrapper/AppWrapper'
import NotFoundLoader from './NotFoundLoader';

type NotFoundPageProps = {
   item: "note" | "quiz" | "study-plan" | "grxnd-tutor-question" | "subject";
}

export default function NotFoundPage ({ item }: NotFoundPageProps) {
   const router = useRouter();
   const { user } = useUser();

   function formatItem () {
      return titleCase(item.replaceAll("-", " "))
   }

   return (
      <AppWrapper>
         <div className="box full">
            <div className="box full">
               <NotFoundLoader size={200} />
            </div>
            <div className="text-xl full bold-700 accent-color-gradient-dark-text">
               We couldn't find that {formatItem()}
            </div>
            <div className="text-xs full pd-05">Sorry {user?.name ?? "mate"}, that {formatItem().toLowerCase()} does not exist or may have been deleted.</div>
            <div className="box full pd-1">
               <button className='xxs pd-12 accent-hover pdx-2 radius-20' onClick={() => router.push("/home")}>
                  <Home size={18} /> Home
               </button>
            </div>
         </div>
      </AppWrapper>
   )
}
