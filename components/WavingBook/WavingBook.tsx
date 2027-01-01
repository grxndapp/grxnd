import "./WavingBook.css";

// Philip's GrxndWelcome.svg. It's written out here rather than used as an image so it stays
// sharp and smooth while the page moves and resizes it. The motion is in WavingBook.css.
// The only change is a slightly darker shadow, so it shows on the sign-in page.
export default function WavingBook () {
   return (
      <svg className="gx-book" viewBox="-8 24 176 166" fill="none" strokeLinejoin="round" strokeLinecap="round" role="img" aria-label="Grxnd's smiling book waves hello">
         <BookColours />
         <g className="gx-fade"><ellipse className="gx-shadow" cx="79" cy="180" rx="56" ry="7" fill="url(#gxshade)"/></g>
         <g className="gx-pop"><g className="gx-body">
         <g className="gx-left">
         <path d="M44 108Q25 113 20 94" stroke="url(#gxarm)" strokeWidth="13"/>
         <use href="#gxhand" x="20" y="93"/>
         </g>
         <g className="gx-lift">
         <path d="M110 108Q127 110 133 99" stroke="url(#gxarm)" strokeWidth="13"/>
         <g className="gx-wave">
         <path d="M133 99Q141 91 141 70" stroke="url(#gxarm)" strokeWidth="13"/>
         <use href="#gxhand" x="141" y="69"/>
         </g></g>
         <BookCover />
         <HappyFace />
         </g></g>
      </svg>
   )
}

/** The colours every part of the book is painted with. */
export function BookColours () {
   return (
      <defs>
      <radialGradient id="gxcover" cx=".28" cy=".14" r="1.06"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.25" stopColor="#E8F5FF" /><stop offset="0.5" stopColor="#D9EDFF" /><stop offset="0.75" stopColor="#C4E3FF" /><stop offset="1" stopColor="#AED4F7" /></radialGradient>
      <linearGradient id="gxblue" x2="1" y2=".18"><stop offset="0" stopColor="#72B4EE" /><stop offset="0.25" stopColor="#A4D9FF" /><stop offset="0.5" stopColor="#8CCBFF" /><stop offset="0.75" stopColor="#71B8FA" /><stop offset="1" stopColor="#589EF0" /></linearGradient>
      <linearGradient id="gxband" x2="1" y2="0"><stop offset="0" stopColor="#9ED2FF" /><stop offset="0.5" stopColor="#D6F2FF" /><stop offset="1" stopColor="#B6DEFF" /></linearGradient>
      <linearGradient id="gxback" x2="0" y2="1"><stop offset="0" stopColor="#65AFF8" /><stop offset="0.5" stopColor="#478FE9" /><stop offset="1" stopColor="#3476D3" /></linearGradient>
      <linearGradient id="gxpaper" x2="0" y2="1"><stop offset="0" stopColor="#95BCE5" /><stop offset="0.25" stopColor="#D6ECFF" /><stop offset="0.5" stopColor="#F2F9FF" /><stop offset="0.75" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E2F0FD" /></linearGradient>
      <linearGradient id="gxribbon" x2=".2" y2="1"><stop offset="0" stopColor="#4E91DA" /><stop offset="0.5" stopColor="#75BAFB" /><stop offset="1" stopColor="#85C8FF" /></linearGradient>
      <radialGradient id="gxball" cx=".33" cy=".24" r=".79"><stop offset="0" stopColor="#C4E7FF" /><stop offset="0.25" stopColor="#8FCCFF" /><stop offset="0.5" stopColor="#66AFF7" /><stop offset="0.75" stopColor="#4188E1" /><stop offset="1" stopColor="#559FEF" /></radialGradient>
      <linearGradient id="gxarm" gradientUnits="userSpaceOnUse" x1="138" y1="72" x2="138" y2="116"><stop offset="0" stopColor="#A4DBFF" /><stop offset="0.3333333333333333" stopColor="#75BAFA" /><stop offset="0.6666666666666666" stopColor="#589FED" /><stop offset="1" stopColor="#3476CC" /></linearGradient>
      <radialGradient id="gxshade"><stop stopColor="#467BBE" stopOpacity=".34" /><stop offset="1" stopColor="#467BBE" stopOpacity="0" /></radialGradient>
      <g id="gxhand"><circle r="9.4" fill="url(#gxball)"/><path d="M-5-4Q-2-8 3-6" stroke="white" strokeOpacity=".68" strokeWidth="1.7"/></g>
      <linearGradient id="gxeyes" gradientUnits="userSpaceOnUse" x1="80" y1="87" x2="82" y2="98">
      <stop stopColor="#569FFF" /><stop offset=".45" stopColor="#305FE4" /><stop offset="1" stopColor="#193C91" /></linearGradient>
      <linearGradient id="gxmouth" x2="0" y2="1"><stop stopColor="#192F6B" /><stop offset="1" stopColor="#425BA8" /></linearGradient>
      <linearGradient id="gxtongue" x2=".2" y2="1"><stop stopColor="#FFADB4" /><stop offset="1" stopColor="#FB607F" /></linearGradient>
      <radialGradient id="gxblush"><stop stopColor="#8DC4FF" /><stop offset="1" stopColor="#8DC4FF" stopOpacity="0" /></radialGradient>
      </defs>
   )
}

/** Pages, cover, spine and ribbon. */
export function BookCover () {
   return (<>
      <rect x="39" y="61" width="81" height="105" rx="17" fill="url(#gxback)" /><rect x="46" y="142" width="68" height="17" rx="7" fill="url(#gxpaper)" /><path d="M51 148H109M51 153H107" stroke="#C5DAEF" strokeWidth="1.5" strokeLinecap="round" /><rect x="45" y="53" width="72" height="94" rx="14" fill="url(#gxcover)" stroke="#AFD4F6" strokeWidth="1.2" /><path d="M53 53H58V146H53Q42 146 43 157Q34 151 34 139V70Q34 56 53 53Z" fill="url(#gxblue)" /><path d="M37 79Q45 73 55 74M37 124Q45 118 55 119" stroke="url(#gxband)" strokeWidth="8" strokeLinecap="round" /><path className="gx-tail" d="M69 147H84V173L77 168L69 173Z" fill="url(#gxribbon)" stroke="#5799E0" strokeLinejoin="round" /><path d="M65 61H100Q109 61 109 68" stroke="white" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
   </>)
}

/** Smiling eyes, blush and an open mouth. */
export function HappyFace ({ eyes = true }: { eyes?: boolean }) {
   return (<>
      {eyes && <>
         <path d="M63 98Q69 86 77 95M90 94Q97 83 104 92" stroke="url(#gxeyes)" strokeWidth="4.5"/>
         <path d="M66 92.4Q69 89.8 72 91M94 88.9Q97 87 100 88.3" stroke="#B8EEFF" strokeWidth=".95" opacity=".7"/>
      </>}
      <g fill="url(#gxblush)"><ellipse cx="64" cy="107" rx="9" ry="6"/><ellipse cx="104" cy="104" rx="9" ry="6"/></g>
      <path d="M75 106Q85 110 97 103Q98 124 87 125Q77 123 75 106Z" fill="url(#gxmouth)"/>
      <path d="M80.7 119.1Q86 112.3 94.3 117.4Q92.3 123.1 87 123.5Q83.8 123 80.7 119.1Z" fill="url(#gxtongue)"/>
      <path d="M84 118.1Q85.6 116.9 87.6 116.9" stroke="#FFD6D8" strokeWidth="1.15"/>
   </>)
}
