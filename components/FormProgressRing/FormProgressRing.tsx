import styles from "./FormProgressRing.module.css";

type FormProgressRingProps = {
   step: number;
   totalSteps: number;
   size?: number;
   noLabel?: boolean;
   showPercentageLabel?: boolean;
};

export default function FormProgressRing ({ step, totalSteps, size = 32, showPercentageLabel, noLabel }: FormProgressRingProps) {
   if (!Number.isInteger(totalSteps) || totalSteps < 1) return null;

   const current = Number.isFinite(step)
      ? Math.min(totalSteps, Math.max(0, Math.trunc(step)))
      : 0;
   const label = `Step ${current} of ${totalSteps}`;
   const percentageLabel = `${Math.round((current/totalSteps)*100)}%`;

   return (
      <div
         className={styles.progress}
         role="progressbar"
         aria-label="Form progress"
         aria-valuemin={0}
         aria-valuemax={totalSteps}
         aria-valuenow={current}
         aria-valuetext={label}
      >
         {(!noLabel) && (<span>{showPercentageLabel ? percentageLabel : label}</span>)}
         <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
            <g fill="none" strokeWidth="4">
               <circle cx="16" cy="16" r="14" stroke="#c4c9fa" />
               <circle
                  className={styles.arc}
                  cx="16" cy="16" r="14"
                  stroke="#1121ff"
                  pathLength="100"
                  strokeDasharray="100 100"
                  strokeDashoffset={100 * (1 - current / totalSteps)}
                  transform="rotate(-90 16 16)"
               />
            </g>
         </svg>
      </div>
   );
}
