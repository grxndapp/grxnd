'use client'
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { CustomSpinner } from "@/components/Spinner/Spinner";

type AuthButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
   kind?: "primary" | "light";
   busy?: boolean;
   icon?: React.ReactNode;
}

/** A chunky button that sinks onto its darker edge when pressed. */
export function AuthButton ({ kind = "primary", busy, icon, children, ...props }: AuthButtonProps) {
   return (
      <button type="button" {...props} className={`auth-button ${kind}`} disabled={busy} aria-busy={busy}>
         <span className="auth-button-face">
            {busy ? <CustomSpinner color={kind == "primary" ? "#fff" : "#0a0a0a"} size={20} /> : <>{icon}{children}</>}
         </span>
      </button>
   )
}

type AuthFieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon: React.ReactNode }

/** An input with an icon. Password fields get a button that shows what was typed. */
export function AuthField ({ label, icon, type, ...props }: AuthFieldProps) {
   const [visible, setVisible] = useState(false);
   return (
      <label className="auth-field">
         {icon}
         <input {...props} type={type == "password" && visible ? "text" : type} placeholder={label} aria-label={label} />
         {type == "password" && (
            <button type="button" className="auth-eye" aria-label={visible ? "Hide password" : "Show password"} onMouseDown={(e) => e.preventDefault()} onClick={() => setVisible(!visible)}>
               {visible ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
         )}
      </label>
   )
}
