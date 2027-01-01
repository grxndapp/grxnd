import {
   Atom, Backpack, Calculator, CalendarCheck, CalendarDays, Check, CircleCheck, CircleQuestionMark, ClipboardList, Clock, Coffee, Compass, Dna, Eye,
   Feather, FileText, Flag, FlaskConical, Flame, FolderOpen, Footprints, GraduationCap, House, Laptop, Library, LifeBuoy, Lightbulb, PencilLine, Rocket,
   RotateCcw, Shapes, ShieldCheck, Smile, Sprout, Star, Target, ThumbsUp, TrendingUp, Trophy, Wind, Zap, type LucideIcon,
} from "lucide-react";
import { lookOf, tones, type IconName } from "@/lib/onboardingScenes";

const icons: Record<IconName, LucideIcon> = {
   Atom, Backpack, Calculator, CalendarCheck, CalendarDays, CircleCheck, CircleQuestionMark, ClipboardList, Clock, Coffee, Compass, Dna, Eye, Feather, FileText, Flag,
   FlaskConical, Flame, FolderOpen, Footprints, GraduationCap, House, Laptop, Library, LifeBuoy, Lightbulb, PencilLine, Rocket, RotateCcw, Shapes, ShieldCheck, Smile,
   Sprout, Star, Target, ThumbsUp, TrendingUp, Trophy, Wind, Zap,
};

export type PlainOption = { value: string; label: string; description?: string };

type OnboardingOptionsProps = {
   id: string;
   options: PlainOption[];
   isPicked: (value: string) => boolean;
   onPick: (value: string) => void;
}

/** The answers to a question: one per line, two per line, or small squares for days, times and grades. */
export default function OnboardingOptions ({ id, options, isPicked, onPick }: OnboardingOptionsProps) {
   const look = lookOf(id);
   // Grades with a longer name are easier to read as a list.
   const layout = id === "target_grade" && options.every(o => o.label.length < 3) ? "tiles" : look.layout ?? "list";
   const tall = layout === "grid" && options.length <= 4;

   return (
      <div className={`ob-options ${layout} ${tall ? "tall" : ""} ${id === "studyDays" ? "days" : ""}`}>
         {options.map(({ value, label, description }, i) => {
            const [ink, soft] = tones[i % tones.length];
            const name = look.icons?.[value];
            const Icon = name && icons[name];
            // "Monday" shows as "Mon", and "30 minutes" as a big 30 with a small "minutes".
            const [big, ...small] = id === "studyDays" ? [label.slice(0, 3)] : label.split(" ");
            return (
               <button key={value} type="button" className="ob-option" aria-pressed={isPicked(value)} aria-label={label} onClick={() => onPick(value)} style={{ "--i": i } as React.CSSProperties}>
                  <span className="ob-face">
                     {layout === "tiles" ? (<>
                        <b>{big}</b>
                        {small.length > 0 && <small>{small.join(" ")}</small>}
                     </>) : (<>
                        {Icon && <i className="ob-chip" style={{ color: ink, background: soft }}><Icon size={21} strokeWidth={2.3} /></i>}
                        <span className="ob-label">{label}{description && <small>{description}</small>}</span>
                        {layout === "list" && <i className="ob-tick"><Check size={14} strokeWidth={4} /></i>}
                     </>)}
                  </span>
               </button>
            )
         })}
      </div>
   )
}
