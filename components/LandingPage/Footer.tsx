'use client'
import { Brand, links } from "./Brand";
import "./Footer.css";

const groups = [
  { title: "Explore", items: [
    ["Home", "#grxnd-landing-top"],
    ["Study demo", "#grxnd-landing-demo"],
    ["Pricing", "#grxnd-landing-pricing"],
  ] },
  { title: "Study tools", items: [
    ["Study plan", "#grxnd-landing-demo"],
    ["Grxnd Tutor", "#grxnd-landing-tools"],
    ["Exam Ready Score", "#grxnd-landing-score"],
  ] },
  { title: "Support", items: [
    ["FAQs", "#grxnd-landing-faq"],
    ["Give feedback", "https://www.grxnd.app/feedback"],
    ["Log in", links.login],
    ["Privacy", "/privacy"],
    ["Terms", "/terms"],
  ] },
];

function LochScene() {
  return (
    <svg className="GrxndLandingFooterLoch" aria-hidden="true"
      viewBox="0 0 1440 280" preserveAspectRatio="none">
      <defs>
        <linearGradient id="grxnd-footer-water" x2="0" y2="1">
          <stop stopColor="#cbdcff"/><stop offset="1" stopColor="#7796e6"/>
        </linearGradient>
        <linearGradient id="grxnd-footer-light" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#fff"/>
        </linearGradient>
        <path id="grxnd-footer-pine" d="M0 0-10 28-5 26-16 47-9 45-20 65H20L9 45 16 47 5 26 10 28Z"/>
      </defs>
      <g fill="url(#grxnd-footer-light)" opacity=".7">
        <path d="M0 76V22Q43 4 61 45Q101 33 119 65Q154 58 185 76Z"/>
        <path d="M1180 76Q1211 58 1246 63Q1263 29 1305 44Q1346 -8 1406 52L1440 48V76Z"/>
      </g>
      <circle cx="762" cy="109" r="43" fill="#fffbe6"/>
      <path fill="#d2d8ff" d="M0 63 103 86 222 43 331 95 443 69 531 106 615 81 730 131 824 86 900 108 1026 48 1152 95 1301 46 1440 83V177H0Z"/>
      <path fill="#adb9f0" d="M0 61 139 118 295 83 415 125 487 104 689 150 920 124 1026 94 1088 112 1220 67 1330 110 1440 60V179H0Z"/>
      <path fill="#879ad9" d="M0 108Q90 74 257 124T629 158L988 154Q1081 114 1248 121L1440 75V180H0Z"/>
      <path fill="url(#grxnd-footer-water)" d="M0 157H1440V280H0Z"/>
      <path fill="#637dc0" d="M0 106Q124 108 207 146Q298 174 467 179H0ZM1440 128Q1338 103 1222 142Q1142 169 999 170H1440Z"/>
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".75">
        <path d="M715 163h93m-74 5h53m-55 8h72m-60 5h28m-78 12h109m-61 14h36m-72 16h35m-188-36h52m297 3h45m-125 44h95m-437-20h53"/>
      </g>
      <g stroke="#586bac" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M948 47q7 0 11 5 3-7 11-8m17-16q5 0 8 4 3-6 9-7m-7 35q5 0 8 4 3-6 9-7"/>
      </g>
      <g transform="translate(624 194)">
        <path fill="#fff" d="M0-48V-5H-27Z"/><path fill="#eef3ff" d="M4-36 21-5H4Z"/>
        <path fill="#384c98" d="M-31 0H26L18 7H-24Z"/>
        <path fill="#1121ff" d="M0-47v-8l-15 4Z"/>
      </g>
      {[0,1].map(side => (
        <g key={side} transform={side ? "translate(1440 0) scale(-1 1)" : undefined}>
          <path fill="#6bb09d" d="M0 166Q132 174 292 220T640 285V290H0Z"/>
          <path fill="#427e89" d="M0 191Q125 182 265 235L469 280H0Z"/>
          {Array.from({length:32},(_,i)=>{
            const s=(1.8-i/19)*(.65+.29*Math.cos(i*7.8+side*3));
            const base=206+i*1.9+side*7;
            return <use key={i} href="#grxnd-footer-pine" fill={i%3 ? "#326779" : "#468c89"}
              transform={`translate(${i * 11} ${(base - 63 * s).toFixed(3)}) scale(${s.toFixed(6)})`}/>;
          })}
          <path fill="#295675" d="M0 190Q137 208 259 254L382 280H0Z"/>
        </g>
      ))}
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="GrxndLandingScenicFooter">
      <div className="GrxndLandingFooterGrid">
        <div className="GrxndLandingFooterIntro">
          <Brand />
          <p>Know what to study.<br />Feel exam ready.</p>
        </div>
        {groups.map(({ title, items }) => (
          <nav className="GrxndLandingFooterColumn" key={title} aria-label={title}>
            <h3>{title}</h3>
            {items.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
          </nav>
        ))}
        <nav className="GrxndLandingFooterColumn" aria-label="Social media">
          <h3>Follow us</h3>
          <a className="GrxndLandingFooterInstagram" href="https://www.instagram.com/grxndapp/"
            target="_blank" rel="noopener noreferrer" aria-label="Instagram @grxndapp (opens in a new tab)">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none"/>
            </svg>
            Instagram
          </a>
          <a className="GrxndLandingFooterYouTube" href="https://www.youtube.com/@phillyltd"
            target="_blank" rel="noopener noreferrer" aria-label="YouTube @phillyltd (opens in a new tab)">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <rect x="1" y="4.5" width="22" height="15" rx="4.5" />
              <path d="M10 8.5 16 12l-6 3.5Z" fill="white"/>
            </svg>
            YouTube
          </a>
        </nav>
      </div>
      <LochScene />
    </footer>
  );
}