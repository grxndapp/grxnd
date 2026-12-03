"use client";
import { useId, type ReactNode } from "react";

export type SubjectLoaderProps = {
   /** Width and height in CSS pixels. Artwork scales through its SVG viewBox. */
   size?: number;
   className?: string;
};

// No visible labels, external assets, animation libraries, or background fills.
// These illustrations are decorative. Put loading status text in the parent UI.
// Motion is opt-in: reduced-motion users see the fully drawn static artwork.
const styles = `
  .grxnd-subject-loader { display:inline-block; vertical-align:middle; flex-shrink:0; }
  .grxnd-subject-loader .gl-ground { transform-origin:80px 140px; }
  .grxnd-subject-loader .gl-book { transform-origin:80px 112px; }
  .grxnd-subject-loader .gl-page { transform-origin:80px 80px; }
  .grxnd-subject-loader .gl-star { transform-box:fill-box; transform-origin:center; }
  .grxnd-subject-loader .gl-plant { transform-origin:80px 102px; }
  .grxnd-subject-loader .gl-growth { transform-origin:80px 103px; }
  .grxnd-subject-loader .gl-leaf-left { transform-origin:79px 77px; }
  .grxnd-subject-loader .gl-leaf-right { transform-origin:81px 63px; }
  .grxnd-subject-loader .gl-board { transform-origin:80px 116px; }
  .grxnd-subject-loader .gl-flask { transform-origin:80px 129px; }
  .grxnd-subject-loader .gl-terminal { transform-origin:80px 120px; }
  .grxnd-subject-loader .gl-calculator { transform-origin:80px 125px; }
  .grxnd-subject-loader .gl-eye { transform-box:fill-box; transform-origin:center; }
  .grxnd-subject-loader .gl-moon-front { opacity:0; }
  .grxnd-subject-loader .gl-cursor { transform:translateX(47px); }
  @media (prefers-reduced-motion:no-preference) {
    .grxnd-subject-loader .gl-calculator { animation:gl-calculator-bob 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-math-key { animation:gl-key-press 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-math-key-two { animation-delay:.45s; }
    .grxnd-subject-loader .gl-math-key-three { animation-delay:.9s; }
    .grxnd-subject-loader .gl-math-key-four { animation-delay:1.35s; }
    .grxnd-subject-loader .gl-ground { animation:gl-shadow 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-float { animation:gl-float 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-book { animation:gl-book-open 4.8s ease-in-out infinite; }
    .grxnd-subject-loader .gl-page { animation:gl-page-turn 4.8s ease-in-out infinite; }
    .grxnd-subject-loader .gl-star { animation:gl-twinkle 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-delay { animation-delay:-1.8s; }
    .grxnd-subject-loader .gl-moon { animation:gl-orbit 4.8s linear infinite; }
    .grxnd-subject-loader .gl-moon-back { animation:gl-back 4.8s steps(1,end) infinite; }
    .grxnd-subject-loader .gl-moon-front { animation:gl-front 4.8s steps(1,end) infinite; }
    .grxnd-subject-loader .gl-plant { animation:gl-sway 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-growth { animation:gl-grow 5.4s ease-in-out infinite; }
    .grxnd-subject-loader .gl-leaf-left { animation:gl-leaf-left 5.4s ease-in-out infinite; }
    .grxnd-subject-loader .gl-leaf-right { animation:gl-leaf-right 5.4s ease-in-out infinite; }
    .grxnd-subject-loader .gl-board { animation:gl-board-bob 4.8s ease-in-out infinite; }
    .grxnd-subject-loader .gl-check { stroke-dasharray:1; animation:gl-check 4.8s ease-in-out infinite both; }
    .grxnd-subject-loader .gl-check-two { animation-delay:.6s; }
    .grxnd-subject-loader .gl-check-three { animation-delay:1.2s; }
    .grxnd-subject-loader .gl-flask { animation:gl-rock 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-wave { animation:gl-wave 2.4s linear infinite; }
    .grxnd-subject-loader .gl-bubble { animation:gl-bubble 2.4s ease-out infinite both; }
    .grxnd-subject-loader .gl-bubble-two { animation-delay:-.8s; }
    .grxnd-subject-loader .gl-bubble-three { animation-delay:-1.6s; }
    .grxnd-subject-loader .gl-air { animation:gl-air 2.8s ease-out infinite both; }
    .grxnd-subject-loader .gl-air-two { animation-delay:-1.4s; }
    .grxnd-subject-loader .gl-terminal { animation:gl-terminal-bob 3.6s ease-in-out infinite; }
    .grxnd-subject-loader .gl-code { animation:gl-type 4s steps(5,end) infinite; }
    .grxnd-subject-loader .gl-cursor { animation:gl-cursor-move 4s steps(5,end) infinite; }
    .grxnd-subject-loader .gl-cursor-mark { animation:gl-cursor-blink 1s steps(1,end) infinite; }
    .grxnd-subject-loader .gl-eye { animation:gl-blink 5.4s ease-in-out infinite; }
  }
  @keyframes gl-shadow { 0%,100%{transform:scaleX(1);opacity:.12} 50%{transform:scaleX(.8);opacity:.07} }
  @keyframes gl-calculator-bob { 0%,100%{transform:translateY(0) rotate(-4deg)} 50%{transform:translateY(-8px) rotate(4deg)} }
  @keyframes gl-key-press { 0%,8%,30%,100%{transform:translateY(0);fill:#F3EDFF} 16%,22%{transform:translateY(2px);fill:#FFD16A} }
  @keyframes gl-float { 0%,100%{transform:translateY(2px)} 50%{transform:translateY(-4px)} }
  @keyframes gl-twinkle { 0%,100%{transform:scale(.75);opacity:.55} 50%{transform:scale(1.1);opacity:1} }
  @keyframes gl-book-open { 0%,100%{transform:translateY(1px) scaleX(.86)} 20%,80%{transform:translateY(-4px) scaleX(1)} }
  @keyframes gl-page-turn { 0%,22%{transform:scaleX(1);opacity:0} 27%{opacity:1} 60%{transform:scaleX(-1);opacity:1} 70%,100%{transform:scaleX(-1);opacity:0} }
  @keyframes gl-orbit {
    0%,100%{transform:translate(23px,80px)}
    12.5%{transform:translate(40px,65px)}
    25%{transform:translate(80px,59px)}
    37.5%{transform:translate(120px,65px)}
    50%{transform:translate(137px,80px)}
    62.5%{transform:translate(120px,95px)}
    75%{transform:translate(80px,101px)}
    87.5%{transform:translate(40px,95px)}
  }
  @keyframes gl-back { 0%{opacity:1} 50%{opacity:0} 100%{opacity:1} }
  @keyframes gl-front { 0%{opacity:0} 50%{opacity:1} 100%{opacity:0} }
  @keyframes gl-sway { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(4deg)} }
  @keyframes gl-grow { 0%,100%{transform:scale(.75,.7)} 30%,78%{transform:scale(1)} }
  @keyframes gl-leaf-left { 0%,100%{transform:rotate(14deg) scale(.8)} 35%,75%{transform:rotate(0) scale(1)} }
  @keyframes gl-leaf-right { 0%,100%{transform:rotate(-14deg) scale(.75)} 42%,75%{transform:rotate(0) scale(1)} }
  @keyframes gl-board-bob { 0%,100%{transform:translateY(0) rotate(-3deg)} 50%{transform:translateY(-5px) rotate(2deg)} }
  @keyframes gl-check { 0%,10%{stroke-dashoffset:1;opacity:0} 16%{opacity:1} 30%,70%{stroke-dashoffset:0;opacity:1} 82%,100%{stroke-dashoffset:0;opacity:0} }
  @keyframes gl-rock { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg) translateY(-3px)} }
  @keyframes gl-wave { from{transform:translateX(0)} to{transform:translateX(-40px)} }
  @keyframes gl-bubble { 0%{transform:translateY(0);opacity:0} 15%{opacity:.7} 85%{opacity:.6} 100%{transform:translateY(-35px);opacity:0} }
  @keyframes gl-air { 0%{transform:translate(0,0);opacity:0} 20%{opacity:.8} 100%{transform:translate(5px,-22px);opacity:0} }
  @keyframes gl-terminal-bob { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-6px) rotate(2deg)} }
  @keyframes gl-type { 0%,12%{clip-path:inset(0 100% 0 0)} 62%,88%{clip-path:inset(0 0 0 0)} 100%{clip-path:inset(0 100% 0 0)} }
  @keyframes gl-cursor-move { 0%,12%{transform:translateX(0)} 62%,88%{transform:translateX(47px)} 100%{transform:translateX(0)} }
  @keyframes gl-cursor-blink { 0%,55%{opacity:1} 56%,100%{opacity:0} }
  @keyframes gl-blink { 0%,43%,47%,100%{transform:scaleY(1)} 45%{transform:scaleY(.12)} }
`;

function Frame({ size = 128, className = "", children }: SubjectLoaderProps & { children: ReactNode }) {
   return (
      <svg width={size} height={size} viewBox="0 0 160 160" fill="none"
         xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"
         className={`grxnd-subject-loader ${className}`}>
         <style>{styles}</style>
         {children}
      </svg>
   );
}

function Shadow({ width = 29 }: { width?: number }) {
   return <ellipse className="gl-ground" cx="80" cy="140" rx={width} ry="4.5" fill="#292043" opacity=".12" />;
}

function Sparkle({ x, y, color = "#F5BD4F", small = false }: { x: number; y: number; color?: string; small?: boolean }) {
   return <g transform={`translate(${x} ${y}) scale(${small ? .65 : 1})`}>
      <path className={`gl-star ${small ? "gl-delay" : ""}`} d="M0-8Q0 0 8 0Q0 0 0 8Q0 0-8 0Q0 0 0-8Z" fill={color} />
   </g>;
}

function Face({ x, y, dark = false }: { x: number; y: number; dark?: boolean }) {
   const ink = dark ? "#D6F9EC" : "#364252";
   return <g transform={`translate(${x} ${y})`}>
      <g className="gl-eye" fill={ink}>
         <rect x="-11" y="-4" width="4" height="6" rx="2" />
         <rect x="7" y="-4" width="4" height="6" rx="2" />
      </g>
      <path d="M-4 5Q0 9 4 5" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="-14" cy="4" rx="3.5" ry="2" fill="#F59DAE" opacity=".8" />
      <ellipse cx="14" cy="4" rx="3.5" ry="2" fill="#F59DAE" opacity=".8" />
   </g>;
}

/** A smiling calculator bounces as its keys light up in sequence. */
export function MathLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow />
      <g className="gl-float">
         <path d="M24 42V56M17 49H31" stroke="#F5BD4F" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <g className="gl-float gl-delay">
         <path d="M130 70L140 80M140 70L130 80" stroke="#F08FA9" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g className="gl-float">
         <path d="M21 110H32M21 117H32" stroke="#65BFA8" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <Sparkle x={124} y={30} small />
      <g className="gl-calculator">
         <rect x="44" y="31" width="76" height="103" rx="18" fill="#7858B3" />
         <rect x="40" y="26" width="76" height="103" rx="18" fill="#A18AD6" />
         <path d="M51 43Q51 35 59 35H94" stroke="#D0BEF1" strokeWidth="4" strokeLinecap="round" />
         <rect x="50" y="42" width="56" height="33" rx="10" fill="#806AAE" />
         <rect x="50" y="39" width="56" height="33" rx="10" fill="#E5F8EE" />
         <path d="M57 46H65" stroke="white" strokeWidth="3" strokeLinecap="round" />
         <Face x={78} y={54} />
         {[
         { x: 51, y: 83, className: "" },
         { x: 71, y: 83, className: "gl-math-key-two" },
         { x: 51, y: 103, className: "gl-math-key-three" },
         { x: 71, y: 103, className: "gl-math-key-four" },
         ].map(({ x, y, className }) => <g key={`${x}-${y}`}>
         <rect x={x} y={y + 2} width="15" height="14" rx="5" fill="#785EAA" />
         <rect className={`gl-math-key ${className}`} x={x} y={y} width="15" height="14" rx="5" fill="#F3EDFF" />
         </g>)}
         <rect x="91" y="85" width="15" height="34" rx="6" fill="#785EAA" />
         <rect x="91" y="83" width="15" height="34" rx="6" fill="#FFD16A" />
         <path d="M95.5 97H101.5M95.5 103H101.5" stroke="#8C6429" strokeWidth="2.5" strokeLinecap="round" />
      </g>
   </Frame>;
}

/** An opening book with a page turning from right to left. */
export function EnglishLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow width={35} />
      <Sparkle x={27} y={40} />
      <Sparkle x={133} y={55} color="#AA92ED" small />
      <g className="gl-book">
         <path d="M23 54Q50 44 80 57Q110 44 137 54V121Q109 111 80 124Q51 111 23 121Z" fill="#C75270" />
         <path d="M23 49Q50 39 80 52Q110 39 137 49V115Q109 105 80 118Q51 105 23 115Z" fill="#F28199" />
         <path d="M29 46Q53 39 80 52V111Q54 100 29 108Z" fill="#FFF8E7" />
         <path d="M80 52Q107 39 131 46V108Q106 100 80 111Z" fill="#FFFCF3" />
         <path d="M80 53V111" stroke="#E3CBA9" strokeWidth="3" strokeLinecap="round" />
         <path d="M38 57Q53 54 69 59M38 65Q53 62 69 67M38 73Q49 71 59 74" stroke="#D9BC9C" strokeWidth="3" strokeLinecap="round" />
         <path d="M92 59Q107 54 121 57M92 67Q107 62 121 65M101 74Q112 71 121 73" stroke="#D9BC9C" strokeWidth="3" strokeLinecap="round" />
         <path d="M111 44V64L116 60L121 63V44" fill="#F7C45B" />
         <g className="gl-page" opacity="0">
         <path d="M80 52Q105 34 130 43V105Q105 96 80 111Z" fill="#FFF2D5" stroke="#EAD9B9" strokeWidth="1.5" />
         <path d="M91 57Q105 50 120 52M91 65Q105 58 120 60M91 73Q103 67 113 68" stroke="#D9BC9C" strokeWidth="3" strokeLinecap="round" />
         </g>
         <Face x={80} y={89} />
      </g>
   </Frame>;
}

function Moon() {
   return <g className="gl-moon" transform="translate(23 80)">
      <circle r="9" fill="#E9E2FA" />
      <path d="M3-8A9 9 0 0 1 3 8A9 9 0 0 0 3-8Z" fill="#C6B6E6" />
      <circle cx="-3" cy="-2" r="2.1" fill="#C6B6E6" />
      <circle cx="3" cy="3" r="1.5" fill="#C6B6E6" />
   </g>;
}

/** The moon goes behind the planet, then crosses in front. */
export function PhysicsLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow />
      <Sparkle x={31} y={35} />
      <Sparkle x={127} y={31} color="#B5A0EE" small />
      <circle cx="134" cy="118" r="2.5" fill="#F4C865" />
      <circle cx="23" cy="110" r="2" fill="#B5A0EE" />
      <g className="gl-float">
         <ellipse cx="80" cy="80" rx="57" ry="21" stroke="#CFBDEB" strokeWidth="2.5" strokeDasharray="3 6" />
         <g className="gl-moon-back"><Moon /></g>
         <circle cx="80" cy="78" r="34" fill="#9B7BE2" />
         <path d="M96 48A34 34 0 0 1 58 104A34 34 0 0 0 96 48Z" fill="#7D5BC7" />
         <path d="M52 60Q77 69 108 64M47 75Q73 84 112 78M53 93Q78 99 106 94" stroke="#B89AEC" strokeWidth="6" strokeLinecap="round" />
         <path d="M62 53Q67 49 74 48" stroke="#D9C6FA" strokeWidth="4" strokeLinecap="round" />
         <Face x={80} y={77} />
         <path d="M23 80C23 91.6 48.5 101 80 101S137 91.6 137 80" stroke="#E7D8FA" strokeWidth="2.5" strokeDasharray="3 6" />
         <g className="gl-moon-front"><Moon /></g>
      </g>
   </Frame>;
}

/** A seedling unfurls and sways above a smiling terracotta pot. */
export function BiologyLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow width={26} />
      <Sparkle x={33} y={61} color="#EFC25A" small />
      <Sparkle x={126} y={42} color="#95D4AC" />
      <g className="gl-plant">
         <g className="gl-growth">
         <path d="M80 105Q77 81 83 52" stroke="#379B70" strokeWidth="5" strokeLinecap="round" />
         <g className="gl-leaf-left">
            <path d="M79 77C57 82 41 66 43 47C65 44 80 57 79 77Z" fill="#66C88D" />
            <path d="M49 54Q63 63 78 76" stroke="#379B70" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M50 50Q59 50 65 55" stroke="#A0E4B1" strokeWidth="3" strokeLinecap="round" />
         </g>
         <g className="gl-leaf-right">
            <path d="M81 63C80 41 96 30 117 33C116 54 103 67 81 63Z" fill="#8DDB9D" />
            <path d="M83 61Q98 46 110 40" stroke="#45A875" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M97 39Q104 36 111 37" stroke="#C2EFC3" strokeWidth="3" strokeLinecap="round" />
         </g>
         </g>
      </g>
      <path d="M53 100H107L101 126Q100 133 93 133H67Q60 133 59 126Z" fill="#DD886D" />
      <path d="M94 101H107L101 126Q100 133 93 133H86Q94 124 94 101Z" fill="#C8725C" />
      <rect x="49" y="94" width="62" height="13" rx="6.5" fill="#F1AA89" />
      <ellipse cx="80" cy="96" rx="25" ry="3.5" fill="#805845" />
      <path d="M80 96V90" stroke="#379B70" strokeWidth="5" strokeLinecap="round" />
      <path d="M57 99H68" stroke="#FFD0AF" strokeWidth="3" strokeLinecap="round" />
      <Face x={80} y={116} />
   </Frame>;
}

/** Three checkmarks draw themselves one after another. */
export function AdministrationLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow />
      <Sparkle x={28} y={57} color="#F4C35C" />
      <Sparkle x={132} y={113} color="#8DCFB8" small />
      <g className="gl-board">
         <rect x="42" y="30" width="79" height="102" rx="16" fill="#358F85" />
         <rect x="38" y="26" width="79" height="102" rx="16" fill="#69BCAF" />
         <rect x="46" y="35" width="63" height="83" rx="10" fill="#FFFAEF" />
         <rect x="61" y="24" width="34" height="16" rx="6" fill="#DCA64C" />
         <rect x="61" y="21" width="34" height="15" rx="6" fill="#F5CD76" />
         <rect x="72" y="25" width="12" height="4" rx="2" fill="#FFF1CC" />
         {[53, 75, 97].map((y, index) => <g key={y}>
         <rect x="54" y={y} width="13" height="13" rx="4" fill="#DFF0E5" />
         <path className={`gl-check ${index === 1 ? "gl-check-two" : index === 2 ? "gl-check-three" : ""}`}
            d={`M57 ${y + 6}l3 3 6-7`} pathLength="1" stroke="#359780" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
         <path d={`M76 ${y + 4}h23M76 ${y + 10}h${index === 1 ? 15 : 19}`}
            stroke="#C9D4CE" strokeWidth="3" strokeLinecap="round" />
         </g>)}
      </g>
   </Frame>;
}

/** Moving liquid and rising bubbles stay clipped inside the glass. */
export function ChemistryLoader(props: SubjectLoaderProps) {
   const clipId = `gl-flask-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
   const flask = "M68 42H92V69L115 111Q122 128 106 129H54Q38 128 45 111L68 69Z";
   return <Frame {...props}>
      <defs><clipPath id={clipId}><path d={flask} /></clipPath></defs>
      <Shadow />
      <Sparkle x={29} y={89} color="#B59ADD" small />
      <Sparkle x={130} y={68} color="#F0C55E" />
      <g className="gl-flask">
         <circle className="gl-air" cx="78" cy="29" r="4" fill="#8FDCC7" />
         <circle className="gl-air gl-air-two" cx="89" cy="29" r="3" fill="#B59AE7" />
         <path d={flask} fill="#E3F5F2" fillOpacity=".62" />
         <g clipPath={`url(#${clipId})`}>
         <path className="gl-wave" d="M20 91Q30 85 40 91T60 91T80 91T100 91T120 91T140 91T160 91V139H20Z" fill="#8BD7BA" />
         <path className="gl-wave" d="M20 99Q30 105 40 99T60 99T80 99T100 99T120 99T140 99T160 99V139H20Z" fill="#55BCA3" />
         <circle className="gl-bubble" cx="62" cy="120" r="4" fill="#D4F8D9" />
         <circle className="gl-bubble gl-bubble-two" cx="95" cy="116" r="3" fill="#D4F8D9" />
         <circle className="gl-bubble gl-bubble-three" cx="80" cy="125" r="3.5" fill="#D4F8D9" />
         </g>
         <path d={flask} stroke="#83BBB9" strokeWidth="3.5" strokeLinejoin="round" />
         <path d="M74 51V71L57 101" stroke="white" strokeOpacity=".8" strokeWidth="4" strokeLinecap="round" />
         <path d="M52 114L51 118" stroke="white" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
         <rect x="63" y="36" width="34" height="9" rx="4.5" fill="#B5DFD9" />
         <path d="M69 39H82" stroke="#ECFCF6" strokeWidth="2.5" strokeLinecap="round" />
         <Face x={80} y={106} />
      </g>
   </Frame>;
}

/** A tiny terminal types a command with a blinking cursor. */
export function ComputerScienceLoader(props: SubjectLoaderProps) {
   return <Frame {...props}>
      <Shadow width={33} />
      <Sparkle x={132} y={38} color="#F4C462" />
      <g className="gl-float" stroke="#A78DD6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
         <path d="M25 96L19 102L25 108M135 112L141 118L135 124" />
      </g>
      <g className="gl-terminal">
         <path d="M72 111H90L93 128H69Z" fill="#8F83BA" />
         <rect x="58" y="126" width="46" height="7" rx="3.5" fill="#B2A3D6" />
         <rect x="29" y="38" width="106" height="81" rx="15" fill="#8978B3" />
         <rect x="25" y="33" width="106" height="81" rx="15" fill="#B7A5DF" />
         <rect x="33" y="41" width="90" height="65" rx="9" fill="#30354C" />
         <path d="M33 50Q33 41 42 41H114Q123 41 123 50V55H33Z" fill="#444A64" />
         <circle cx="43" cy="48" r="2.5" fill="#F29DAB" />
         <circle cx="52" cy="48" r="2.5" fill="#F4CC73" />
         <circle cx="61" cy="48" r="2.5" fill="#8AD5B6" />
         <path d="M42 66L47 70L42 74" stroke="#91DEC0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
         <g className="gl-code" fill="#B9ACE5">
         <rect x="54" y="67" width="7" height="5" rx="1.5" />
         <rect x="64" y="67" width="7" height="5" rx="1.5" />
         <rect x="74" y="67" width="7" height="5" rx="1.5" />
         <rect x="84" y="67" width="7" height="5" rx="1.5" />
         <rect x="94" y="67" width="5" height="5" rx="1.5" />
         </g>
         <g className="gl-cursor"><rect className="gl-cursor-mark" x="55" y="65" width="3" height="10" rx="1" fill="#A5E9C8" /></g>
         <Face x={78} y={89} dark />
      </g>
   </Frame>;
}

const activityStyles = `
  .grxnd-subject-loader .al-sheet {
    transform-origin: 80px 115px;
  }

  .grxnd-subject-loader .al-pencil {
    transform-origin: 108px 85px;
  }

  .grxnd-subject-loader .al-card {
    transform-origin: 80px 80px;
  }

  .grxnd-subject-loader .al-hand-left {
    transform-origin: 43px 105px;
  }

  .grxnd-subject-loader .al-hand-right {
    transform-origin: 117px 105px;
  }

  .grxnd-subject-loader .al-number {
    transform-origin: 80px 58px;
  }

  @media (prefers-reduced-motion: no-preference) {
    .grxnd-subject-loader .al-sheet {
      animation: al-sheet-float 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-answer {
      animation: al-answer-glow 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-check {
      stroke-dasharray: 1;
      animation: al-check-draw 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-writing {
      stroke-dasharray: 1;
      animation: al-write 4.8s ease-in-out infinite both;
    }

    .grxnd-subject-loader .al-writing-two {
      animation-delay: .5s;
    }

    .grxnd-subject-loader .al-writing-three {
      animation-delay: 1s;
    }

    .grxnd-subject-loader .al-pencil {
      animation: al-pencil-write 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-card {
      animation: al-card-turn 4.2s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-day {
      animation: al-day-fill 4.2s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-day-two {
      animation-delay: .45s;
    }

    .grxnd-subject-loader .al-day-three {
      animation-delay: .9s;
    }

    .grxnd-subject-loader .al-hand-left {
      animation: al-left-hand 1.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-hand-right {
      animation: al-right-hand 1.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .al-number {
      animation: al-number-bob 1.8s ease-in-out infinite;
    }
  }

  @keyframes al-sheet-float {
    0%, 100% { transform: translateY(0) rotate(-3deg); }
    50% { transform: translateY(-6px) rotate(3deg); }
  }

  @keyframes al-answer-glow {
    0%, 18%, 100% { fill: #E9E2F5; }
    35%, 78% { fill: #C8EDD9; }
  }

  @keyframes al-check-draw {
    0%, 20% { stroke-dashoffset: 1; opacity: 0; }
    28% { opacity: 1; }
    45%, 78% { stroke-dashoffset: 0; opacity: 1; }
    95%, 100% { stroke-dashoffset: 0; opacity: 0; }
  }

  @keyframes al-write {
    0%, 10% { stroke-dashoffset: 1; opacity: 0; }
    15% { opacity: 1; }
    40%, 72% { stroke-dashoffset: 0; opacity: 1; }
    88%, 100% { stroke-dashoffset: 0; opacity: 0; }
  }

  @keyframes al-pencil-write {
    0%, 100% { transform: translate(0, -5px) rotate(-5deg); }
    15% { transform: translate(-4px, 0) rotate(0deg); }
    28% { transform: translate(5px, 2px) rotate(4deg); }
    40% { transform: translate(-3px, 8px) rotate(-3deg); }
    53% { transform: translate(5px, 10px) rotate(3deg); }
    65% { transform: translate(-2px, 16px) rotate(-2deg); }
    80% { transform: translate(8px, 0) rotate(8deg); }
  }

  @keyframes al-card-turn {
    0%, 16%, 100% { transform: translateY(0) scaleX(1); }
    38% { transform: translateY(-5px) scaleX(.08); }
    60%, 80% { transform: translateY(-7px) scaleX(1); }
  }

  @keyframes al-day-fill {
    0%, 12%, 100% { fill: #E9E5F1; }
    28%, 72% { fill: #A7DEC5; }
  }

  @keyframes al-left-hand {
    0%, 100% { transform: translateY(-8px) rotate(-8deg); }
    50% { transform: translateY(8px) rotate(5deg); }
  }

  @keyframes al-right-hand {
    0%, 100% { transform: translateY(8px) rotate(-5deg); }
    50% { transform: translateY(-8px) rotate(8deg); }
  }

  @keyframes al-number-bob {
    0%, 100% { transform: translateY(0) rotate(-5deg); }
    50% { transform: translateY(-4px) rotate(5deg); }
  }
`;

/* ── QUIZ ─────────────────────────────────────────────── */

export function QuizLoader(props: SubjectLoaderProps) {
   return (
      <Frame {...props}>
         <style>{activityStyles}</style>

         <Shadow />
         <Sparkle x={27} y={46} />
         <Sparkle x={133} y={101} color="#93CEB6" small />

         <g className="al-sheet">
         <rect
            x="44" y="30" width="76" height="103"
            rx="17" fill="#8266AF"
         />
         <rect
            x="40" y="26" width="76" height="103"
            rx="17" fill="#B19AD9"
         />
         <rect
            x="48" y="35" width="60" height="85"
            rx="11" fill="#FFFBF2"
         />

         {/* Question mark */}
         <path
            d="M70 51C70 40 88 40 88 51C88 58 79 58 79 64"
            stroke="#9C7BCB"
            strokeWidth="5"
            strokeLinecap="round"
         />
         <circle cx="79" cy="72" r="2.7" fill="#9C7BCB" />

         {/* Unselected answer */}
         <rect
            x="56" y="82" width="44" height="11"
            rx="5.5" fill="#EEE8F5"
         />
         <circle cx="63" cy="87.5" r="2.5" fill="#C7B6DC" />
         <path
            d="M71 87.5H91"
            stroke="#C7B6DC"
            strokeWidth="3"
            strokeLinecap="round"
         />

         {/* Correct answer */}
         <rect
            className="al-answer"
            x="56" y="99" width="44" height="12"
            rx="6" fill="#C8EDD9"
         />
         <path
            className="al-check"
            d="M61 105L64 108L69 102"
            pathLength="1"
            stroke="#398E71"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
         />
         <path
            d="M76 105H91"
            stroke="#73AC93"
            strokeWidth="3"
            strokeLinecap="round"
         />
         </g>
      </Frame>
   );
}

/* ── NOTE MAKING ──────────────────────────────────────── */

export function NoteMakingLoader(props: SubjectLoaderProps) {
   return (
      <Frame {...props}>
         <style>{activityStyles}</style>

         <Shadow />
         <Sparkle x={28} y={59} color="#A98BD5" small />
         <Sparkle x={130} y={34} />

         <g className="al-sheet">
         <rect
            x="40" y="30" width="77" height="101"
            rx="15" fill="#D8AC63"
         />
         <rect
            x="36" y="26" width="77" height="101"
            rx="15" fill="#F2CE85"
         />
         <rect
            x="45" y="34" width="60" height="85"
            rx="9" fill="#FFFBF0"
         />

         <path
            d="M53 48H72"
            stroke="#D4AA62"
            strokeWidth="5"
            strokeLinecap="round"
         />

         {/* Faint ruled lines */}
         <path
            d="M53 64H94M53 78H94M53 92H87"
            stroke="#EFE5D1"
            strokeWidth="3"
            strokeLinecap="round"
         />

         {/* Handwritten strokes */}
         <g
            stroke="#A899C5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
         >
            <path
               className="al-writing"
               d="M53 64L60 62L65 65L72 62L79 64L91 63"
               pathLength="1"
            />
            <path
               className="al-writing al-writing-two"
               d="M53 78L61 76L67 79L75 76L83 78L92 77"
               pathLength="1"
            />
            <path
               className="al-writing al-writing-three"
               d="M53 92L60 90L67 93L74 90L83 91"
               pathLength="1"
            />
         </g>

         <path
            d="M54 108H68"
            stroke="#E6D7BA"
            strokeWidth="3"
            strokeLinecap="round"
         />

         {/* Pencil angled down toward the paper */}
         <g className="al-pencil">
            <g transform="translate(111 75) rotate(32)">
               <rect
               x="-6" y="-29" width="12" height="43"
               rx="3" fill="#A78BD5"
               />
               <path d="M2-26V13H6V-26Z" fill="#8768B6" />
               <path
               d="M-3-24V7"
               stroke="#D7C5F2"
               strokeWidth="2"
               strokeLinecap="round"
               />
               <rect
               x="-6" y="-35" width="12" height="10"
               rx="4" fill="#EF9CAE"
               />
               <path d="M-6-25H6" stroke="#E9D8EF" strokeWidth="4" />
               <path d="M-6 14H6L0 27Z" fill="#EDC895" />
               <path d="M-2.5 21.5L0 27L2.5 21.5Z" fill="#4E425E" />
            </g>
         </g>
         </g>
      </Frame>
   );
}

/* ── FLASHCARD MAKING ─────────────────────────────────── */

export function FlashcardMakingLoader(props: SubjectLoaderProps) {
   return (
      <Frame {...props}>
         <style>{activityStyles}</style>

         <Shadow width={33} />
         <Sparkle x={28} y={43} color="#EDBA5C" />
         <Sparkle x={135} y={109} color="#9ACFB9" small />

         <g className="gl-float">
         {/* Back cards */}
         <g transform="rotate(-13 80 83)">
            <rect
               x="40" y="37" width="76" height="91"
               rx="15" fill="#D6BCEB"
            />
            <path
               d="M51 48H82"
               stroke="#EEE0F8"
               strokeWidth="4"
               strokeLinecap="round"
            />
         </g>

         <g transform="rotate(9 80 83)">
            <rect
               x="40" y="36" width="76" height="91"
               rx="15" fill="#A6D9C3"
            />
         </g>

         {/* Front card */}
         <g className="al-card">
            <rect
               x="43" y="38" width="76" height="91"
               rx="15" fill="#C79953"
            />
            <rect
               x="39" y="33" width="76" height="91"
               rx="15" fill="#F6D48C"
            />
            <rect
               x="47" y="41" width="60" height="75"
               rx="10" fill="#FFFBEF"
            />

            {/* Little idea star */}
            <path
               d="M77 49L81 57L90 58L83 64L85 73L77 68L69 73L71 64L64 58L73 57Z"
               fill="#EABC62"
               strokeLinejoin="round"
            />

            <Face x={77} y={86} />

            <path
               d="M65 105H89"
               stroke="#E9D7B2"
               strokeWidth="3"
               strokeLinecap="round"
            />
         </g>
         </g>
      </Frame>
   );
}

/* ── STUDY PLANNER ────────────────────────────────────── */

export function StudyPlannerLoader(props: SubjectLoaderProps) {
   const days = [
      { x: 49, y: 69 },
      { x: 71, y: 69, active: "al-day" },
      { x: 93, y: 69 },
      { x: 49, y: 91, active: "al-day al-day-two" },
      { x: 71, y: 91 },
      { x: 93, y: 91, active: "al-day al-day-three" },
   ];

   return (
      <Frame {...props}>
         <style>{activityStyles}</style>

         <Shadow width={33} />
         <Sparkle x={26} y={57} color="#F0BE5C" small />
         <Sparkle x={133} y={37} color="#A790D6" />

         <g className="al-sheet">
         <rect
            x="35" y="35" width="94" height="95"
            rx="17" fill="#5A9D94"
         />
         <rect
            x="31" y="30" width="94" height="95"
            rx="17" fill="#FFFBF2"
         />

         {/* Calendar header */}
         <path
            d="M48 30H108Q125 30 125 47V57H31V47Q31 30 48 30Z"
            fill="#8BC9BB"
         />
         <path
            d="M41 54H115"
            stroke="#75B4A6"
            strokeWidth="2"
            strokeLinecap="round"
         />

         {/* Binding loops */}
         <path
            d="M53 26V39M103 26V39"
            stroke="#527F7B"
            strokeWidth="7"
            strokeLinecap="round"
         />
         <path
            d="M52 26V34M102 26V34"
            stroke="#C8E9DB"
            strokeWidth="2"
            strokeLinecap="round"
         />

         {days.map(({ x, y, active }) => (
            <g key={`${x}-${y}`}>
               <rect
               className={active}
               x={x} y={y} width="16" height="16"
               rx="5"
               fill={active ? "#A7DEC5" : "#E9E5F1"}
               />

               {active ? (
               <path
                  d={`M${x + 4} ${y + 8}l3 3 5-6`}
                  stroke="#488F76"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
               ) : (
               <path
                  d={`M${x + 5} ${y + 8}h6`}
                  stroke="#C2B7D2"
                  strokeWidth="2"
                  strokeLinecap="round"
               />
               )}
            </g>
         ))}
         </g>
      </Frame>
   );
}

/* ── 67 METHOD ────────────────────────────────────────── */

/**
 * Stylised palms facing upward, alternating up and down
 * like the 67 balancing gesture.
 */
function SixtySevenPalm() {
   return (
      <g>
         {/* Sleeve and cuff */}
         <path
         d="M35 112H51L54 135H31Z"
         fill="#A98ED4"
         />
         <rect
         x="33" y="108" width="20" height="9"
         rx="4.5" fill="#CEB9ED"
         />

         {/* Open hand, viewed at an angle */}
         <path
         d="
            M35 109
            L31 102
            L20 98
            Q15 96 17 92
            Q18 89 23 91
            L34 94
            L24 86
            Q20 83 23 80
            Q25 78 29 81
            L40 89
            L32 79
            Q29 75 32 73
            Q35 71 38 75
            L47 87
            L43 78
            Q41 74 44 73
            Q48 72 50 77
            L56 90
            L62 86
            Q66 83 69 86
            Q71 89 67 92
            L59 100
            Q56 105 51 109
            Z
         "
         fill="#F2C59E"
         stroke="#D9A67F"
         strokeWidth="1.5"
         strokeLinejoin="round"
         />

         {/* Palm crease */}
         <path
         d="M37 98Q44 94 52 97M50 91Q47 95 49 101"
         stroke="#D59D76"
         strokeWidth="2"
         strokeLinecap="round"
         />

         <path
         d="M36 103L39 107"
         stroke="#FFE0BF"
         strokeWidth="3"
         strokeLinecap="round"
         />
      </g>
   );
}

export function SixtySevenLoader(props: SubjectLoaderProps) {
   return (
      <Frame {...props}>
         <style>{activityStyles}</style>

         <Shadow width={38} />

         <Sparkle x={24} y={46} color="#8CCDB6" small />
         <Sparkle x={137} y={52} color="#EEC166" small />

         {/* Rounded, font-independent 6 and 7 */}
         <g className="al-number">
         <g
            stroke="#8667B5"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
         >
            <path d="M69 35C54 35 50 48 50 58C50 71 70 72 70 59C70 47 51 48 51 58" />
            <path d="M85 35H107L91 68" />
         </g>

         <g
            transform="translate(-1 -2)"
            stroke="#B69ADD"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
         >
            <path d="M69 35C54 35 50 48 50 58C50 71 70 72 70 59C70 47 51 48 51 58" />
            <path d="M85 35H107L91 68" />
         </g>
         </g>

         <g className="al-hand-left">
         <SixtySevenPalm />
         </g>

         <g className="al-hand-right">
         <g transform="translate(160 0) scale(-1 1)">
            <SixtySevenPalm />
         </g>
         </g>
      </Frame>
   );
}

const extraLoaderStyles = `
  .grxnd-subject-loader .el-graduate {
    transform-origin: 80px 126px;
  }

  .grxnd-subject-loader .el-cap {
    transform-origin: 80px 48px;
  }

  .grxnd-subject-loader .el-tassel {
    transform-origin: 107px 36px;
  }

  .grxnd-subject-loader .el-wave-arm {
    transform-origin: 105px 96px;
  }

  .grxnd-subject-loader .el-lyric-sheet {
    transform-origin: 80px 119px;
  }

  .grxnd-subject-loader .el-singing-mouth {
    transform-box: fill-box;
    transform-origin: center;
  }

  .grxnd-subject-loader .el-lyric-highlight {
    transform-box: fill-box;
    transform-origin: left center;
  }

  .grxnd-subject-loader .el-equalizer-bar {
    transform-box: fill-box;
    transform-origin: center bottom;
  }

  @media (prefers-reduced-motion: no-preference) {
    .grxnd-subject-loader .el-graduate {
      animation: el-graduate-bob 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-cap {
      animation: el-cap-tip 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-tassel {
      animation: el-tassel-swing 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-wave-arm {
      animation: el-arm-reach 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-lyric-sheet {
      animation: el-lyric-sway 3.2s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-singing-mouth {
      animation: el-sing .8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-lyric-highlight {
      animation: el-lyric-progress 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-lyric-line-two {
      animation-delay: 1.6s;
    }

    .grxnd-subject-loader .el-lyric-line-three {
      animation-delay: 3.2s;
    }

    .grxnd-subject-loader .el-music-note {
      animation: el-note-rise 3.2s ease-in-out infinite;
    }

    .grxnd-subject-loader .el-music-note-two {
      animation-delay: -1.6s;
    }

    .grxnd-subject-loader .el-equalizer-bar {
      animation: el-equalizer .9s ease-in-out infinite alternate;
    }

    .grxnd-subject-loader .el-bar-two {
      animation-delay: -.3s;
    }

    .grxnd-subject-loader .el-bar-three {
      animation-delay: -.6s;
    }

    .grxnd-subject-loader .el-bar-four {
      animation-delay: -.15s;
    }

    .grxnd-subject-loader .el-bar-five {
      animation-delay: -.45s;
    }
  }

  @keyframes el-graduate-bob {
    0%, 100% { transform: translateY(0); }
    45%, 60% { transform: translateY(-3px); }
  }

  @keyframes el-cap-tip {
    0%, 18%, 88%, 100% {
      transform: translate(0, 0) rotate(0deg);
    }
    40%, 58% {
      transform: translate(7px, -16px) rotate(12deg);
    }
    72% {
      transform: translate(3px, -7px) rotate(5deg);
    }
  }

  @keyframes el-tassel-swing {
    0%, 18%, 88%, 100% { transform: rotate(0deg); }
    40% { transform: rotate(-20deg); }
    58% { transform: rotate(12deg); }
    72% { transform: rotate(-8deg); }
  }

  @keyframes el-arm-reach {
    0%, 10%, 95%, 100% { transform: rotate(0deg); }
    25%, 78% { transform: rotate(-100deg); }
  }

  @keyframes el-lyric-sway {
    0%, 100% { transform: translateY(0) rotate(-3deg); }
    50% { transform: translateY(-5px) rotate(3deg); }
  }

  @keyframes el-sing {
    0%, 100% { transform: scale(1, .7); }
    50% { transform: scale(1.1, 1.15); }
  }

  @keyframes el-lyric-progress {
    0%, 5% { transform: scaleX(0); opacity: 0; }
    8% { opacity: 1; }
    30%, 36% { transform: scaleX(1); opacity: 1; }
    45%, 100% { transform: scaleX(1); opacity: 0; }
  }

  @keyframes el-note-rise {
    0% { transform: translate(0, 7px); opacity: 0; }
    20% { opacity: 1; }
    75% { opacity: 1; }
    100% { transform: translate(3px, -15px); opacity: 0; }
  }

  @keyframes el-equalizer {
    from { transform: scaleY(.4); }
    to { transform: scaleY(1); }
  }
`;

/* ── ANY SUBJECT ─────────────────────────────────────── */

export function AnySubjectLoader(props: SubjectLoaderProps) {
  return (
    <Frame {...props}>
      <style>{extraLoaderStyles}</style>

      <Shadow width={30} />
      <Sparkle x={26} y={57} color="#F0C366" small />
      <Sparkle x={135} y={78} color="#A99AD8" small />

      <g className="el-graduate">
        {/* Shoes */}
        <rect
          x="54" y="123" width="23" height="10"
          rx="5" fill="#73608F"
        />
        <rect
          x="83" y="123" width="23" height="10"
          rx="5" fill="#73608F"
        />

        {/* Graduation gown */}
        <path
          d="M63 85Q80 79 97 85L107 125Q80 134 53 125Z"
          fill="#A18ACD"
        />
        <path
          d="M92 85L97 85L107 125Q101 128 94 129Z"
          fill="#8C73BB"
        />

        {/* Collar and stole */}
        <path
          d="M65 85L80 96L95 85L89 108L80 102L71 108Z"
          fill="#F4D17E"
        />
        <path
          d="M80 103V125"
          stroke="#C3ADE4"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Resting arm */}
        <path
          d="M58 94Q48 101 48 113"
          stroke="#A18ACD"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <circle cx="48" cy="116" r="6" fill="#F2C7A5" />

        {/* Neck */}
        <rect
          x="73" y="78" width="14" height="12"
          rx="5" fill="#E7B58F"
        />

        {/* Ears */}
        <circle cx="54" cy="63" r="6" fill="#EABD99" />
        <circle cx="106" cy="63" r="6" fill="#EABD99" />

        {/* Head */}
        <rect
          x="55" y="39" width="50" height="46"
          rx="22" fill="#F5D1AE"
        />

        {/* Hair, visible when the cap lifts */}
        <path
          d="
            M55 57
            Q52 37 68 35
            Q80 27 94 37
            Q107 39 105 57
            L99 50
            Q89 51 83 44
            Q72 54 61 49
            Z
          "
          fill="#695066"
        />

        <Face x={80} y={64} />

        {/* Arm reaches toward the cap */}
        <g className="el-wave-arm">
          <path
            d="M105 96Q119 101 131 91"
            stroke="#A18ACD"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M128 94L132 90"
            stroke="#CFBCE9"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <ellipse
            cx="136" cy="87" rx="6" ry="7"
            transform="rotate(30 136 87)"
            fill="#F5D1AE"
          />
          <path
            d="M134 84L137 88"
            stroke="#DFAC86"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Cap lifts, tilts, then returns */}
        <g className="el-cap">
          <path
            d="M58 35H102V46Q80 56 58 46Z"
            fill="#655185"
          />
          <path
            d="M43 32L80 19L117 32L80 46Z"
            fill="#8D75B7"
          />
          <path
            d="M43 32L80 46L117 32V36L80 50L43 36Z"
            fill="#746096"
          />
          <path
            d="M54 31L80 22L101 29"
            stroke="#B8A1DB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="80" cy="32" r="3" fill="#EAC573" />

          <path
            d="M82 32L107 36"
            stroke="#F3D184"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <g className="el-tassel">
            <path
              d="M107 36V53"
              stroke="#F3D184"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="107" cy="53" r="2.5" fill="#DFB65F" />
            <path
              d="M104 55H110L112 64Q107 67 102 64Z"
              fill="#F3CF7A"
            />
            <path
              d="M107 57V63"
              stroke="#D9AB52"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </Frame>
  );
}

/* ── LYRIC GIMMICK ───────────────────────────────────── */

export function LyricGimmickLoader(props: SubjectLoaderProps) {
  return (
    <Frame {...props}>
      <style>{extraLoaderStyles}</style>

      <Shadow width={30} />
      <Sparkle x={132} y={111} color="#EBC168" small />

      {/* Floating musical note */}
      <g transform="translate(24 65) rotate(-12)">
        <g className="el-music-note">
          <ellipse
            cx="0" cy="8" rx="6" ry="4.5"
            transform="rotate(-20 0 8)"
            fill="#AD8BD3"
          />
          <path
            d="M5 7V-13Q8-8 14-7"
            stroke="#AD8BD3"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Floating paired notes */}
      <g transform="translate(128 49) rotate(10)">
        <g className="el-music-note el-music-note-two">
          <ellipse
            cx="-4" cy="12" rx="4.5" ry="3.5"
            transform="rotate(-20 -4 12)"
            fill="#68BCA7"
          />
          <ellipse
            cx="10" cy="8" rx="4.5" ry="3.5"
            transform="rotate(-20 10 8)"
            fill="#68BCA7"
          />
          <path
            d="M0 11V-7L14-11V7M0-2L14-6"
            stroke="#68BCA7"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      <g className="el-lyric-sheet">
        {/* Sheet depth */}
        <path
          d="M53 31H98L116 49V119Q116 131 104 131H53Q41 131 41 119V43Q41 31 53 31Z"
          fill="#CA839C"
        />

        {/* Main sheet */}
        <path
          d="M49 27H94L112 45V115Q112 127 100 127H49Q37 127 37 115V39Q37 27 49 27Z"
          fill="#F7EAF0"
        />

        {/* Folded corner */}
        <path
          d="M94 27V39Q94 45 100 45H112"
          fill="#E8B6CD"
        />
        <path
          d="M94 28V39Q94 45 100 45H111"
          stroke="#DDA4BE"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Small title mark */}
        <rect
          x="49" y="39" width="25" height="5"
          rx="2.5" fill="#D9A3BC"
        />

        {/* Lyric lines */}
        {[
          { y: 54, width: 49, className: "" },
          { y: 65, width: 39, className: "el-lyric-line-two" },
          { y: 76, width: 45, className: "el-lyric-line-three" },
        ].map(({ y, width, className }) => (
          <g key={y}>
            <rect
              x="49" y={y} width={width} height="4"
              rx="2" fill="#E3CEDD"
            />
            <rect
              className={`el-lyric-highlight ${className}`}
              x="49" y={y} width={width} height="4"
              rx="2" fill="#AA80BF"
            />
          </g>
        ))}

        {/* Singing face */}
        <path
          d="M59 94Q63 89 67 94M85 94Q89 89 93 94"
          stroke="#68516D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="56" cy="98" rx="4" ry="2.5"
          fill="#EDA3B7"
        />
        <ellipse
          cx="96" cy="98" rx="4" ry="2.5"
          fill="#EDA3B7"
        />

        <g className="el-singing-mouth">
          <ellipse
            cx="76" cy="100" rx="4.5" ry="5"
            fill="#68516D"
          />
          <ellipse
            cx="76" cy="102.5" rx="2.5" ry="1.5"
            fill="#EAA0B4"
          />
        </g>

        {/* Tiny equalizer */}
        <g fill="#B692CB">
          {[
            { x: 60, height: 6, className: "" },
            { x: 67, height: 10, className: "el-bar-two" },
            { x: 74, height: 12, className: "el-bar-three" },
            { x: 81, height: 9, className: "el-bar-four" },
            { x: 88, height: 6, className: "el-bar-five" },
          ].map(({ x, height, className }) => (
            <rect
              key={x}
              className={`el-equalizer-bar ${className}`}
              x={x}
              y={120 - height}
              width="4"
              height={height}
              rx="2"
            />
          ))}
        </g>
      </g>
    </Frame>
  );
}

const fillBlankStyles = `
  .grxnd-subject-loader .fb-sheet {
    transform-origin: 80px 120px;
  }

  .grxnd-subject-loader .fb-word {
    transform-origin: 80px 81px;
  }

  .grxnd-subject-loader .fb-cursor {
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .grxnd-subject-loader .fb-sheet {
      animation: fb-sheet-float 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .fb-word {
      animation: fb-word-drop 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .fb-blank {
      animation: fb-blank-fill 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .fb-cursor {
      animation: fb-cursor-blink 4.8s steps(1, end) infinite;
    }

    .grxnd-subject-loader .fb-check {
      stroke-dasharray: 1;
      animation: fb-check-draw 4.8s ease-in-out infinite;
    }

    .grxnd-subject-loader .fb-success {
      animation: fb-success-pop 4.8s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
  }

  @keyframes fb-sheet-float {
    0%, 100% {
      transform: translateY(0) rotate(-2deg);
    }
    50% {
      transform: translateY(-4px) rotate(2deg);
    }
  }

  @keyframes fb-word-drop {
    0%, 26% {
      transform: translateY(-29px) rotate(-7deg) scale(.95);
      opacity: 0;
    }
    34% {
      transform: translateY(-29px) rotate(-7deg) scale(1);
      opacity: 1;
    }
    48% {
      transform: translateY(2px) rotate(2deg) scale(1.04, .94);
      opacity: 1;
    }
    56%, 80% {
      transform: translateY(0) rotate(0deg) scale(1);
      opacity: 1;
    }
    92%, 100% {
      transform: translateY(0) rotate(0deg) scale(.95);
      opacity: 0;
    }
  }

  @keyframes fb-blank-fill {
    0%, 42%, 100% {
      fill: #F0EAF8;
      stroke: #C2ACDE;
    }
    54%, 82% {
      fill: #E1F3E9;
      stroke: #92CDB0;
    }
  }

  @keyframes fb-cursor-blink {
    0%, 12%, 24% { opacity: 1; }
    6%, 18%, 30%, 100% { opacity: 0; }
  }

  @keyframes fb-check-draw {
    0%, 54% {
      stroke-dashoffset: 1;
      opacity: 0;
    }
    58% {
      opacity: 1;
    }
    68%, 82% {
      stroke-dashoffset: 0;
      opacity: 1;
    }
    92%, 100% {
      stroke-dashoffset: 0;
      opacity: 0;
    }
  }

  @keyframes fb-success-pop {
    0%, 52% {
      transform: scale(.7);
      opacity: 0;
    }
    62% {
      transform: scale(1.12);
      opacity: 1;
    }
    70%, 82% {
      transform: scale(1);
      opacity: 1;
    }
    92%, 100% {
      transform: scale(.9);
      opacity: 0;
    }
  }
`;

export function FillInTheBlankLoader(props: SubjectLoaderProps) {
  return (
    <Frame {...props}>
      <style>{fillBlankStyles}</style>

      <Shadow width={31} />
      <Sparkle x={26} y={54} color="#EFC369" small />
      <Sparkle x={132} y={39} color="#AA91D6" small />

      <g className="fb-sheet">
        {/* Worksheet depth */}
        <rect
          x="40"
          y="33"
          width="84"
          height="100"
          rx="17"
          fill="#8D77B5"
        />

        {/* Rounded cover */}
        <rect
          x="36"
          y="28"
          width="84"
          height="100"
          rx="17"
          fill="#B6A0DC"
        />

        {/* Paper */}
        <rect
          x="44"
          y="36"
          width="68"
          height="84"
          rx="11"
          fill="#FFFBF2"
        />

        {/* Heading */}
        <path
          d="M54 48H72"
          stroke="#CFBCDF"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Sentence above the blank */}
        <path
          d="M54 61H65M71 61H84M90 61H101"
          stroke="#D8CCD9"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Blank answer slot */}
        <rect
          className="fb-blank"
          x="53"
          y="70"
          width="50"
          height="22"
          rx="7"
          fill="#E1F3E9"
          stroke="#92CDB0"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        {/* Blinking insertion cursor */}
        <path
          className="fb-cursor"
          d="M62 76V86"
          stroke="#A286C2"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Word tile drops into the blank */}
        <g className="fb-word">
          <rect
            x="57"
            y="75"
            width="42"
            height="16"
            rx="5"
            fill="#6FAF95"
          />

          <rect
            x="57"
            y="72"
            width="42"
            height="16"
            rx="5"
            fill="#A7DEC3"
          />

          <path
            d="M62 76H68"
            stroke="#DDF5E7"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Small “abc” lettering drawn as paths */}
          <g
            stroke="#3C7864"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M70 79V84M70 80C66 77 64 82 67 84Q69 85 70 82" />
            <path d="M76 76V84M76 80C80 77 82 83 78 84H76" />
            <path d="M90 79Q85 77 85 82Q85 86 90 83" />
          </g>
        </g>

        <Face x={78} y={103} />

        {/* Success badge */}
        <g className="fb-success">
          <circle cx="115" cy="112" r="13" fill="#6FAF95" />
          <circle cx="113" cy="109" r="13" fill="#B5E4C9" />

          <path
            className="fb-check"
            d="M107 109L111 113L119 104"
            pathLength="1"
            stroke="#3C8669"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </Frame>
  );
}

const wavingCharacterStyles = `
  .grxnd-subject-loader .wc-character {
    transform-origin: 80px 125px;
  }

  .grxnd-subject-loader .wc-arm {
    transform-origin: 105px 85px;
  }

  .grxnd-subject-loader .wc-eyes {
    transform-origin: 78px 76px;
  }

  .grxnd-subject-loader .wc-wave-lines {
    opacity: .65;
  }

  @media (prefers-reduced-motion: no-preference) {
    .grxnd-subject-loader .wc-character {
      animation: wc-bob 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .wc-arm {
      animation: wc-wave 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .wc-eyes {
      animation: wc-blink 5.4s ease-in-out infinite;
    }

    .grxnd-subject-loader .wc-wave-lines {
      animation: wc-wave-lines 3.6s ease-in-out infinite;
    }
  }

  @keyframes wc-bob {
    0%, 100% {
      transform: translateY(0) rotate(-2deg);
    }
    50% {
      transform: translateY(-5px) rotate(2deg);
    }
  }

  @keyframes wc-wave {
    0%, 12%, 85%, 100% { transform: rotate(0deg); }
    24%, 48%, 72% { transform: rotate(-14deg); }
    36%, 60% { transform: rotate(12deg); }
  }

  @keyframes wc-blink {
    0%, 42%, 47%, 100% { transform: scaleY(1); }
    44%, 45% { transform: scaleY(.12); }
  }

  @keyframes wc-wave-lines {
    0%, 12%, 85%, 100% { opacity: 0; }
    24%, 48%, 72% { opacity: .75; }
    36%, 60% { opacity: .25; }
  }
`;

type WavingCharacterLoaderProps = SubjectLoaderProps & {
  color?: string;
};

export function WavingCharacterLoader({
  color = "#B9DDF5",
  ...props
}: WavingCharacterLoaderProps) {
  return (
    <Frame {...props}>
      <style>{wavingCharacterStyles}</style>

      <Shadow width={28} />

      <g className="wc-character">
        {/* Little feet */}
        <ellipse
          cx="63"
          cy="126"
          rx="13"
          ry="7"
          fill={color}
        />
        <ellipse
          cx="94"
          cy="126"
          rx="13"
          ry="7"
          fill={color}
        />

        <path
          d="M53 129Q63 134 73 129M84 129Q94 134 104 129"
          stroke="#4C789B"
          strokeOpacity=".15"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Resting arm */}
        <path
          d="M51 85Q37 92 36 106"
          stroke={color}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M36 106L39 111"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Waving arm: the whole limb rotates at the shoulder */}
        <g className="wc-arm">
          <path
            d="M104 85Q121 84 126 64"
            stroke={color}
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Open palm and rounded fingers */}
          <path
            d="
              M120 68
              Q114 64 113 58
              L111 54
              Q110 51 113 50
              Q116 49 118 53
              L119 55
              L118 43
              Q118 39 121 39
              Q124 39 124 43
              L125 51
              L126 38
              Q126 34 129 35
              Q132 35 131 39
              L131 51
              L134 41
              Q135 37 138 39
              Q140 40 139 44
              L136 55
              L139 49
              Q141 46 143 48
              Q145 50 143 53
              L137 65
              Q131 74 120 68
              Z
            "
            fill={color}
          />

          {/* Subtle palm crease */}
          <path
            d="M121 59Q126 56 131 59"
            stroke="#4C789B"
            strokeOpacity=".25"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <path
            d="M125 66Q130 67 133 63"
            stroke="white"
            strokeOpacity=".4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Soft rounded body */}
        <path
          d="
            M78 41
            C56 41 44 56 44 79
            L44 100
            C44 120 58 129 78 129
            C99 129 112 120 112 100
            L112 79
            C112 56 100 41 78 41
            Z
          "
          fill={color}
        />

        {/* Gentle shaded edge */}
        <path
          d="
            M99 49
            C108 57 112 67 112 79
            V100
            C112 120 99 129 78 129
            Q64 129 55 123
            C83 129 104 116 104 96
            V76
            Q104 58 99 49
            Z
          "
          fill="#4C789B"
          opacity=".11"
        />

        {/* Forehead highlight */}
        <path
          d="M56 65Q59 52 73 50"
          stroke="white"
          strokeOpacity=".55"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Belly highlight */}
        <ellipse
          cx="77"
          cy="108"
          rx="18"
          ry="11"
          fill="white"
          opacity=".18"
        />

        {/* Friendly eyes */}
        <g className="wc-eyes" fill="#3D607B">
          <rect x="64" y="71" width="5" height="9" rx="2.5" />
          <rect x="87" y="71" width="5" height="9" rx="2.5" />
        </g>

        {/* Rosy cheeks */}
        <ellipse
          cx="59" cy="85" rx="6" ry="3.5"
          fill="#F0AFC1" opacity=".8"
        />
        <ellipse
          cx="97" cy="85" rx="6" ry="3.5"
          fill="#F0AFC1" opacity=".8"
        />

        {/* Open smile */}
        <path
          d="M69 85Q78 89 87 85Q85 97 78 97Q71 97 69 85Z"
          fill="#3D607B"
        />
        <path
          d="M73 94Q78 90 83 94Q78 99 73 94Z"
          fill="#EDABBD"
        />
      </g>

      {/* Small motion marks beside the raised hand */}
      <g
        className="wc-wave-lines"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M143 27L147 22" />
        <path d="M148 35L153 33" />
      </g>
    </Frame>
  );
}

const grxndTutorStyles = `
  .grxnd-subject-loader .gt-character {
    transform-origin: 80px 126px;
  }

  .grxnd-subject-loader .gt-star-arm {
    transform-origin: 110px 86px;
  }

  .grxnd-subject-loader .gt-star {
    transform-box: fill-box;
    transform-origin: center;
  }

  .grxnd-subject-loader .gt-scan {
    opacity: .65;
  }

  .grxnd-subject-loader .gt-sparkle {
    transform-box: fill-box;
    transform-origin: center;
  }

  @media (prefers-reduced-motion: no-preference) {
    .grxnd-subject-loader .gt-character {
      animation: gt-bob 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .gt-star-arm {
      animation: gt-lift 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .gt-star {
      animation: gt-star-pulse 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .gt-scan {
      animation: gt-scan-photo 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .gt-sparkle {
      animation: gt-sparkle 3.6s ease-in-out infinite;
    }

    .grxnd-subject-loader .gt-sparkle-two {
      animation-delay: -1.8s;
    }
  }

  @keyframes gt-bob {
    0%, 100% {
      transform: translateY(0) rotate(-3deg);
    }
    50% {
      transform: translateY(-5px) rotate(2deg);
    }
  }

  @keyframes gt-lift {
    0%, 100% { transform: rotate(5deg); }
    50% { transform: rotate(-8deg); }
  }

  @keyframes gt-star-pulse {
    0%, 100% { transform: scale(.95); }
    50% { transform: scale(1.06); }
  }

  @keyframes gt-scan-photo {
    0%, 100% {
      transform: translateY(0);
      opacity: .35;
    }
    50% {
      transform: translateY(23px);
      opacity: .9;
    }
  }

  @keyframes gt-sparkle {
    0%, 100% {
      transform: scale(.65);
      opacity: .35;
    }
    50% {
      transform: scale(1.05);
      opacity: 1;
    }
  }
`;

export function GrxndTutorLoader(props: SubjectLoaderProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const coverId = `gt-cover-${id}`;
  const blueId = `gt-blue-${id}`;
  const starId = `gt-star-${id}`;

  return (
    <Frame {...props}>
      <style>{grxndTutorStyles}</style>

      <defs>
        <linearGradient
          id={coverId}
          x1="53" y1="41"
          x2="112" y2="119"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F3FAFF" />
          <stop offset="1" stopColor="#C5E3FC" />
        </linearGradient>

        <linearGradient
          id={blueId}
          x1="0" y1="0"
          x2="1" y2="1"
        >
          <stop stopColor="#A5DAFF" />
          <stop offset=".5" stopColor="#72B8F7" />
          <stop offset="1" stopColor="#4389E5" />
        </linearGradient>

        <linearGradient
          id={starId}
          x1="0" y1="0"
          x2=".7" y2="1"
        >
          <stop stopColor="#E2F5FF" />
          <stop offset=".45" stopColor="#A5D9FC" />
          <stop offset="1" stopColor="#5BA5EF" />
        </linearGradient>
      </defs>

      <Shadow width={32} />

      {/* Floating blue sparkles */}
      <g fill={`url(#${starId})`}>
        <path
          className="gt-sparkle"
          d="
            M37 20
            Q39 29 47 31
            Q39 33 37 42
            Q35 33 27 31
            Q35 29 37 20Z
          "
        />
        <path
          className="gt-sparkle gt-sparkle-two"
          d="
            M135 105
            Q137 112 144 114
            Q137 116 135 123
            Q133 116 126 114
            Q133 112 135 105Z
          "
        />
      </g>

      <g className="gt-character">
        {/* Left arm holding the problem photo */}
        <path
          d="M49 91Q27 97 23 77"
          stroke={`url(#${blueId})`}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Right arm and star move together */}
        <g className="gt-star-arm">
          <path
            d="M108 87Q129 82 132 59"
            stroke={`url(#${blueId})`}
            strokeWidth="12"
            strokeLinecap="round"
          />

          <g className="gt-star">
            <path
              d="
                M130 22
                Q133 17 136 23
                L140 32
                L150 35
                Q155 37 151 41
                L143 48
                L144 58
                Q145 64 140 61
                L131 56
                L122 61
                Q117 64 118 58
                L119 48
                L112 41
                Q107 37 113 35
                L124 33Z
              "
              fill={`url(#${starId})`}
              stroke="#7CB8EE"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            <path
              d="M118 38L127 36L132 26"
              stroke="white"
              strokeOpacity=".7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Rounded hand gripping the star */}
          <circle
            cx="132" cy="60" r="8"
            fill={`url(#${blueId})`}
          />
          <path
            d="M128 55Q132 52 136 56"
            stroke="#D4EEFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".7"
          />
        </g>

        {/* Back cover */}
        <rect
          x="43" y="43"
          width="76" height="88"
          rx="15"
          fill="#4D94E9"
        />

        {/* Page block along the bottom */}
        <rect
          x="49" y="109"
          width="65" height="16"
          rx="7"
          fill="#E7F2FD"
        />
        <path
          d="M54 115H109M54 120H106"
          stroke="#C5DAEF"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Front cover */}
        <rect
          x="45" y="37"
          width="71" height="79"
          rx="13"
          fill={`url(#${coverId})`}
          stroke="#AFD4F6"
          strokeWidth="1.2"
        />

        {/* Blue spine */}
        <path
          d="
            M52 37
            H57
            V115
            H53
            Q44 115 44 123
            Q36 118 36 107
            V52
            Q36 39 52 37Z
          "
          fill={`url(#${blueId})`}
        />

        {/* Spine binding bands */}
        <path
          d="M38 60Q45 54 55 55"
          stroke="#BAE4FF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M38 97Q45 91 55 92"
          stroke="#BAE4FF"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Bookmark */}
        <path
          d="M71 116H85V137L78 133L71 137Z"
          fill="#74B7F4"
          stroke="#5799E0"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Cover highlight */}
        <path
          d="M63 45H99Q107 45 108 52"
          stroke="white"
          strokeOpacity=".8"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Happy curved eyes, matching the reference */}
        <path
          d="M64 73Q69 63 76 71M91 71Q97 61 103 70"
          stroke="#285A9A"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Blue cheeks */}
        <ellipse
          cx="65" cy="83"
          rx="6.5" ry="4.5"
          fill="#9DCDF4"
          opacity=".8"
        />
        <ellipse
          cx="103" cy="81"
          rx="6.5" ry="4.5"
          fill="#9DCDF4"
          opacity=".8"
        />

        {/* Open smile */}
        <path
          d="
            M75 80
            Q85 83 96 78
            Q97 96 86 97
            Q77 96 75 80Z
          "
          fill="#285A9A"
        />
        <path
          d="M80 93Q87 86 94 91Q88 101 80 93Z"
          fill="#7ABCF6"
        />

        {/* Problem photo */}
        <g transform="rotate(-9 24 65)">
          <rect
            x="9" y="46"
            width="34" height="40"
            rx="7"
            fill="#80B6E6"
          />
          <rect
            x="7" y="43"
            width="34" height="40"
            rx="7"
            fill="#F5FAFF"
            stroke="#BBD9F2"
            strokeWidth="1.2"
          />

          <rect
            x="11" y="47"
            width="26" height="29"
            rx="4"
            fill="#E6F2FC"
          />

          {/* A little handwritten problem */}
          <g
            stroke="#7698BC"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 53L20 58M20 53L15 58" />
            <path d="M25 54H32M25 58H32" />
            <path d="M15 66H29M15 70H24" />
          </g>

          {/* Scanning beam stays within the photo */}
          <g className="gt-scan">
            <rect
              x="12" y="48"
              width="24" height="4"
              rx="2"
              fill="#85C9F6"
              opacity=".35"
            />
            <path
              d="M12 50H36"
              stroke="#4DA5E9"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>

          <circle cx="24" cy="79" r="1.5" fill="#B2CDE6" />
        </g>

        {/* Hand in front of the photo */}
        <ellipse
          cx="22" cy="82"
          rx="7" ry="6"
          fill={`url(#${blueId})`}
        />
        <path
          d="M18 80Q21 77 25 79"
          stroke="#CDEBFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </Frame>
  );
}