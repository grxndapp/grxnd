'use client'

export default function Highlands() {
  return <svg className="GrxndLandingHighlandsIllustration" aria-hidden="true" viewBox="0 0 1440 810" preserveAspectRatio="none">
    <defs>
      <linearGradient id="grxnd-landing-highlands-fog" x2="0" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity=".05"/></linearGradient>
      <linearGradient id="grxnd-landing-highlands-grass" x2=".2" y2="1"><stop stopColor="#c9e878"/><stop offset=".7" stopColor="#68ba86"/></linearGradient>
      <filter id="grxnd-landing-highlands-paper"><feTurbulence baseFrequency=".59" numOctaves="3" stitchTiles="stitch"/></filter>
      <path id="grxnd-landing-highlands-cloud" d="M0 108 Q30 87 55 93 Q70 62 106 67 C110 17 188 -21 224 41 Q236 50 238 71 Q271 47 300 83 Q347 81 370 108Z"/>
      <g id="grxnd-landing-highlands-pine"><path d="M0 0l-14 41 7 -3 -15 34 10 -3 -17 37 29 -4 27 4 -16 -37 9 3 -13 -34 6 3Z"/><path fill="#123658" opacity=".24" d="M0 0v102l27 4 -16 -37 9 3 -13 -34 6 3Z"/></g>
      <g id="grxnd-landing-highlands-tower"><path fill="#788cb7" d="M0 0h20v62H0z"/><path fill="#b4bbce" d="M0 0h12v60H0z"/><path fill="#526d9c" d="M-3 0L10 -36 23 0ZM5 10h3v8H5zm0 17h3v8H5z"/></g>
    </defs>
    <g fill="url(#grxnd-landing-highlands-fog)">
      <use href="#grxnd-landing-highlands-cloud" transform="translate(-152 133) scale(1.32)"/>
      <use href="#grxnd-landing-highlands-cloud" transform="translate(1110 110) scale(1.27)"/>
      <use href="#grxnd-landing-highlands-cloud" transform="translate(970 250) scale(.48)"/>
      <use href="#grxnd-landing-highlands-cloud" transform="translate(194 325) scale(.55)"/>
      <use href="#grxnd-landing-highlands-cloud" transform="translate(-123 319) scale(1.2)"/>
      <use href="#grxnd-landing-highlands-cloud" transform="translate(1190 320)"/>
    </g>
    <g fill="none" stroke="#466896" strokeWidth="2.4" strokeLinecap="round"><path d="M1135 339q8 -1 13 6 4 -10 14 -11m17 -22q6 0 9 5 3 -7 10 -8m-99 13q5 0 8 4 3 -7 8 -8"/></g>
    <path fill="#D0D4FA" d="M0 397l68 30 77 43 59 -22 45 13 112 -63 104 56 80 -20 260 60 205 -87 80 34 41 -12 82 44 132 -61 105 19V810H0Z"/>
    <path fill="#ADB5EB" d="M0 438l78 32 71 31 108 -25 138 34 530 16 200 -39 72 12 155 -54 88 -4V810H0Z"/>
    <g transform="translate(1284 420)">
      <path fill="#7085ac" d="M-28 24h100v54H-28z"/><path fill="#506895" d="M-23 24L-8 5h48l14 19z"/>
      <use href="#grxnd-landing-highlands-tower" x="-31" y="18"/><use href="#grxnd-landing-highlands-tower" x="37" y="-6"/><use href="#grxnd-landing-highlands-tower" x="62" y="21"/>
      <path fill="#a3b2c6" d="M0 0h37v65H0Z"/><path fill="#586e99" d="M-4 0l12 -23h23L41 0ZM7 12h4v9H7zm12 0h4v9h-4zm0 20h4v9h-4z"/>
      <path stroke="#637ba6" d="M47 -41v-21"/><path fill="#4164ff" d="M47 -62l22 5 -22 6Z"/>
    </g>
    <path fill="#8997D1" d="M0 459Q80 491 121 518T355 572L990 556Q1150 560 1221 498T1440 466V810H0Z"/>
    <path fill="#83bea8" d="M0 482Q99 525 231 537T554 628L1099 600Q1291 482 1440 502V810H0Z"/>
    {[0,1,2].map(k=><g key={k}>
      <path fill={['url(#grxnd-landing-highlands-grass)','#4b9e86','#206976'][k]} d={[
        'M0 510Q81 510 223 584T850 686Q1130 680 1280 584Q1350 539 1440 533V810H0Z',
        'M0 625Q141 569 300 648L1050 731Q1240 589 1440 605V810H0Z',
        'M0 652Q159 687 350 774H1110Q1360 646 1440 665V810H0Z'
      ][k]}/>
      {[0,1].map(side=><g key={side} transform={side?'translate(1440 0) scale(-1 1)':''}>
        {Array.from({length:36},(_,i)=>{
          const s = (.12 + k * .28) * (1 + .72 * Math.sin(i * 31.2 + side * 5 + k)
            + .25 * Math.cos(i * 5)) * (1 - i / 52);
          const y = [536 + side * 25, 627, 705][k] + i * (k === 1 ? 0 : 3) - s * 96;
          // Keep SVG attributes stable across server and browser math implementations.
          return (
            <use
              key={i}
              href="#grxnd-landing-highlands-pine"
              fill={['#5b9f85', '#347d77', '#154e60'][k]}
              transform={`translate(${i * 8} ${y.toFixed(3)}) scale(${s.toFixed(6)})`}
            />
          );
        })}
      </g>)}
    </g>)}
    <path className="GrxndLandingFlightPath" fill="none" stroke="#4375d9" strokeWidth="2" strokeDasharray="7 8" strokeLinecap="round" d="M-14 365C44 413 151 304 101 293S86 367 185 267"/>
    <g className="GrxndLandingPaperPlane" transform="translate(169 238) rotate(-12) scale(.86)"><path fill="#4e81ff" d="M0 0L104 -16 55 54 35 21Z"/><path fill="#173cbe" d="M35 21L104 -16 44 30 29 48Z"/><path fill="#96bbff" d="M0 0L104 -16 35 21Z"/><path fill="#3154ed" d="M29 48L44 30 51 39Z"/></g>
    <rect width="1440" height="810" filter="url(#grxnd-landing-highlands-paper)" opacity=".067"/>
  </svg>
}
