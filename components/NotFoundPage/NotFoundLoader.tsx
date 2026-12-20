import { useId } from "react";

type NotFoundLoaderProps = { size?: number; className?: string };

export default function NotFoundLoader({ size = 240, className }: NotFoundLoaderProps) {
  const id = useId();
  const blue = id + "-blue";
  const cover = id + "-cover";
  const arm = `url(#${blue})`;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 196"
      width={size} height={size * 196 / 230} className={className}
      style={{ display: "block", maxWidth: "100%", height: "auto" }}
      aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <style>{`
        @keyframes grxndLostLean {
          0%, 100% { transform: rotate(0deg) }
          22%, 42% { transform: rotate(4deg) }
          58%, 80% { transform: rotate(-5deg) }
        }
        @keyframes grxndLostScan {
          0%, 100% { transform: rotate(0deg) }
          18% { transform: rotate(-10deg) }
          40% { transform: rotate(12deg) }
          58%, 80% { transform: rotate(18deg) }
        }
        @keyframes grxndLostLook {
          0%, 100% { transform: translate(2px, 0) }
          18% { transform: translate(4px, -3px) }
          40% { transform: translate(4px, 2px) }
          57%, 78% { transform: translate(-3px, -2px) }
        }
        @keyframes grxndLostShrug {
          0%, 42%, 97%, 100% { transform: rotate(0deg) }
          57%, 78% { transform: rotate(30deg) }
        }
        @keyframes grxndLostQuestion {
          0%, 44%, 94%, 100% { opacity: 0; transform: translateY(6px) scale(.6) }
          56% { opacity: 1; transform: translateY(-3px) scale(1.1) }
          65%, 79% { opacity: 1; transform: none }
        }
        @media (prefers-reduced-motion: no-preference) {
          .grxnd-lost-motion { animation: var(--lost-action) 4.4s ease-in-out infinite }
        }
        .grxnd-lost-body { --lost-action: grxndLostLean; transform-origin: 78px 158px }
        .grxnd-lost-lens { --lost-action: grxndLostScan; transform-origin: 136px 79px }
        .grxnd-lost-eyes { --lost-action: grxndLostLook }
        .grxnd-lost-hand { --lost-action: grxndLostShrug; transform-origin: 44px 108px }
        .grxnd-lost-mark { --lost-action: grxndLostQuestion; transform-origin: 47px 43px }
      `}</style>
      <defs>
      <linearGradient id={cover} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F3FAFF" /><stop offset="1" stopColor="#C5E3FC" /></linearGradient>
      <linearGradient id={blue} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#A5DAFF" /><stop offset=".5" stopColor="#72B8F7" /><stop offset="1" stopColor="#4389E5" /></linearGradient>
      </defs>
      <ellipse cx="80" cy="181" rx="53" ry="5" fill="#739ECD" opacity=".16" />
      <g transform="rotate(8 177 66)">
        <path d="M154 25H187L207 45V100Q207 107 200 107H154Q147 107 147 100V32Q147 25 154 25Z"
          fill="#ECF6FF" fillOpacity=".55" stroke="#92B9DF" strokeWidth="2.4" strokeDasharray="5 6" />
        <path d="M187 26V40Q187 45 192 45H206" stroke="#92B9DF" strokeWidth="2.4" />
        <path d="M160 60H193M160 71H185M160 82H175" stroke="#C1DCF4" strokeWidth="3" />
      </g>
      <g className="grxnd-lost-motion grxnd-lost-body">
        <g className="grxnd-lost-motion grxnd-lost-hand">
          <path d="M44 108Q25 113 20 94" stroke={arm} strokeWidth="13" />
          <circle cx="20" cy="93" r="9" fill={arm} />
          <path d="M16 89Q20 86 24 89" stroke="#D4EEFF" strokeWidth="2" />
        </g>
        <path d="M110 108Q134 101 136 81" stroke={arm} strokeWidth="13" />
        <g className="grxnd-lost-motion grxnd-lost-lens">
          <path d="M130 85L155 60" stroke="#285A9A" strokeWidth="10" />
          <path d="M130 85L146 69" stroke="#FFCE72" strokeWidth="6" />
          <circle cx="172" cy="43" r="24" fill="#BEEBFF" fillOpacity=".54" stroke="#285A9A" strokeWidth="6" />
          <circle cx="172" cy="43" r="21" stroke="#80C5FB" strokeWidth="2" />
          <path d="M156 41Q158 30 169 28" stroke="white" strokeWidth="4" />
          <path d="M182 55L185 52" stroke="white" strokeWidth="3" />
        </g>
        <circle cx="136" cy="79" r="9" fill={arm} />
        <path d="M132 74Q136 71 140 74" stroke="#D4EEFF" strokeWidth="2" />
      <rect x="39" y="61" width="81" height="105" rx="17" fill="#4D94E9" />
      <rect x="46" y="142" width="68" height="17" rx="7" fill="#E7F2FD" />
      <path d="M51 148H109M51 153H107" stroke="#C5DAEF" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="45" y="53" width="72" height="94" rx="14" fill={`url(#${cover})`} stroke="#AFD4F6" strokeWidth="1.2" />
      <path d="M53 53H58V146H53Q42 146 43 157Q34 151 34 139V70Q34 56 53 53Z" fill={`url(#${blue})`} />
      <path d="M37 79Q45 73 55 74M37 124Q45 118 55 119" stroke="#BAE4FF" strokeWidth="8" strokeLinecap="round" />
      <path d="M69 147H84V173L77 168L69 173Z" fill="#74B7F4" stroke="#5799E0" strokeLinejoin="round" />
      <path d="M65 61H100Q109 61 109 68" stroke="white" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
        <g className="grxnd-lost-motion grxnd-lost-eyes">
          <g fill="#285A9A">
            <ellipse cx="70" cy="96" rx="3" ry="5" />
            <ellipse cx="99" cy="94" rx="3" ry="5" />
          </g>
          <path d="M65 86L75 84M94 82Q99 77 104 81" stroke="#285A9A" strokeWidth="2.5" />
          <ellipse cx="64" cy="107" rx="7" ry="5" fill="#9DCDF4" opacity=".8" />
          <ellipse cx="104" cy="104" rx="7" ry="5" fill="#9DCDF4" opacity=".8" />
          <path d="M79 115Q85 110 92 114" stroke="#285A9A" strokeWidth="2.8" />
        </g>
      </g>
      <g className="grxnd-lost-motion grxnd-lost-mark">
        <g transform="rotate(-15 47 30)">
          <path d="M38 21C38 9 56 9 56 20C56 27 47 26 47 34" stroke="#508EE4" strokeWidth="5" />
          <circle cx="47" cy="42" r="3" fill="#508EE4" />
        </g>
      </g>
    </svg>
  );
}
