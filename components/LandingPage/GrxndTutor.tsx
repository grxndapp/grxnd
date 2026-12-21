"use client";

import * as React from "react";

export type TutorMode = "lab" | "essay" | "solve";
export interface GrxndTutorProps {
  mode: TutorMode;
  /** Width in pixels. Height scales with the artwork. */
  size?: number;
  className?: string;
  label?: string;
}

const css = `
.GrxndLandingTutor-float{transform-origin:110px 100px;animation:GrxndLandingTutor-float 3.6s ease-in-out infinite}
@keyframes GrxndLandingTutor-float{0%,100%{transform:translateY(2px) rotate(-2deg)}50%{transform:translateY(-6px) rotate(1deg)}}
.GrxndLandingTutor-shadow{transform-origin:109px 173px;animation:GrxndLandingTutor-shadow 3.6s ease-in-out infinite}
@keyframes GrxndLandingTutor-shadow{0%,100%{opacity:.8}50%{transform:scaleX(.78);opacity:.45}}
.GrxndLandingTutor-wave{transform-origin:70px 96px;animation:GrxndLandingTutor-wave 3.6s ease-in-out infinite}
@keyframes GrxndLandingTutor-wave{0%,100%{transform:rotate(-3deg)}25%{transform:rotate(9deg)}50%{transform:rotate(-5deg)}70%{transform:rotate(4deg)}}
.GrxndLandingTutor-hold{transform-origin:144px 96px;animation:GrxndLandingTutor-hold 3.6s ease-in-out infinite}
@keyframes GrxndLandingTutor-hold{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-6deg)}}
.GrxndLandingTutor-blink{transform-origin:119px 85px;animation:GrxndLandingTutor-blink 5s ease-in-out infinite}
@keyframes GrxndLandingTutor-blink{0%,41%,45%,87%,91%,100%{transform:scaleY(1)}43%,89%{transform:scaleY(.08)}}
.GrxndLandingTutor-spark{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-spark 3s ease-in-out infinite}
@keyframes GrxndLandingTutor-spark{0%,100%{opacity:.4;transform:scale(.65)}50%{opacity:1;transform:scale(1.08)}}
.GrxndLandingTutor-flask{transform-origin:168px 90px;animation:GrxndLandingTutor-flask 3.6s ease-in-out infinite}
@keyframes GrxndLandingTutor-flask{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(8deg)}}
.GrxndLandingTutor-bubble{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-bubble 2.4s ease-in-out infinite}
@keyframes GrxndLandingTutor-bubble{0%{transform:scale(.3);opacity:0}25%,75%{opacity:1}100%{transform:translate(5px,-25px) scale(1.15);opacity:0}}
.GrxndLandingTutor-pen{transform-origin:169px 101px;animation:GrxndLandingTutor-pen 2.8s ease-in-out infinite}
@keyframes GrxndLandingTutor-pen{0%,100%{transform:translate(-4px,-3px) rotate(-5deg)}15%{transform:rotate(4deg)}30%{transform:translate(3px,-3px) rotate(-4deg)}45%{transform:translate(6px,0) rotate(4deg)}65%{transform:translate(9px,-4px) rotate(-6deg)}80%{transform:translate(-4px,-8px) rotate(-5deg)}}
.GrxndLandingTutor-tick{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-tick 3s ease-in-out infinite}
@keyframes GrxndLandingTutor-tick{0%,20%{stroke-dashoffset:20;opacity:0}45%,85%{stroke-dashoffset:0;opacity:1}100%{opacity:0}}
.GrxndLandingTutor-math{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-math 3.5s ease-in-out infinite}
@keyframes GrxndLandingTutor-math{0%,100%{transform:translateY(1px) rotate(-8deg)}50%{transform:translateY(-6px) rotate(8deg)}}
.GrxndLandingTutor-calc{transform-origin:170px 86px;animation:GrxndLandingTutor-calc 3s ease-in-out infinite}
@keyframes GrxndLandingTutor-calc{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-5deg)}}
.GrxndLandingTutor-answer{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-answer 3s ease-in-out infinite}
@keyframes GrxndLandingTutor-answer{0%,40%,100%{opacity:0}45%,90%{opacity:1}}
.GrxndLandingTutor-key{transform-box:fill-box;transform-origin:center;animation:GrxndLandingTutor-key 1.5s ease-in-out infinite}
@keyframes GrxndLandingTutor-key{0%,40%,100%{fill:#d9edff}50%,65%{fill:#75a7df}}
.GrxndLandingTutor-enter{transform-origin:110px 95px;animation:GrxndLandingTutor-enter 0.4s ease-in-out both}
@keyframes GrxndLandingTutor-enter{0%{transform:scale(.82) rotate(-5deg);opacity:.45}70%{transform:scale(1.035) rotate(1deg)}100%{transform:scale(1);opacity:1}}
@media(prefers-reduced-motion:reduce){.GrxndLandingTutor-art *{animation:none!important}}
`;

export default function GrxndTutor({mode,size=225,className,label}: GrxndTutorProps) {
  const id = React.useId().replace(/:/g, "");
  const paint = (name:string) => `url(#${id}-${name})`;
  const lab = mode === "lab";
  const essay = mode === "essay";
  return (
    <svg viewBox="0 0 230 190" width={size} height={size*190/230}
      className={["GrxndLandingTutor-art",className].filter(Boolean).join(" ")}
      style={{display:"block",maxWidth:"100%",height:"auto"}}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={!label}
      xmlns="http://www.w3.org/2000/svg">
      <style>{css}</style>
      <defs>
        <linearGradient id={id+"-cover"} x1="0" y1="0" x2=".75" y2="1">
          <stop stopColor="#e8f5ff"/><stop offset="1" stopColor="#c8e4ff"/>
        </linearGradient>
        <linearGradient id={id+"-spine"} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#9bd5ff"/><stop offset="1" stopColor="#65a8ec"/>
        </linearGradient>
        <linearGradient id={id+"-arm"} x1="0" y1="0" x2=".4" y2="1">
          <stop stopColor="#91ceff"/><stop offset="1" stopColor="#64a6ed"/>
        </linearGradient>
        <linearGradient id={id+"-back"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8bc4fb"/><stop offset="1" stopColor="#5899e8"/>
        </linearGradient>
        <linearGradient id={id+"-pages"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#dceeff"/><stop offset="1" stopColor="#f1f7ff"/>
        </linearGradient>
      </defs>
      <ellipse className="GrxndLandingTutor-shadow" cx="109" cy="173" rx="38" ry="3.2" fill="#dce4ec"/>
      <g key={mode} className="GrxndLandingTutor-enter">
        <g className="GrxndLandingTutor-float" strokeLinecap="round" strokeLinejoin="round">
          {mode==="solve" ? (
            <g fill="none" stroke="#a1c8ef" strokeWidth="3">
              <path className="GrxndLandingTutor-math" d="M34 48H46M40 42V54"/>
              <path className="GrxndLandingTutor-math" style={{animationDelay:"-1.5s"}} d="M169 29L178 38M178 29L169 38"/>
              <path className="GrxndLandingTutor-math" style={{animationDelay:"-2.3s"}} d="M186 125H197M186 131H197"/>
              <path className="GrxndLandingTutor-math" d="M38 125H49"/>
            </g>
          ) : (
            <>
              <path className="GrxndLandingTutor-spark" d="M42 43Q43 51 51 52Q43 53 42 61Q41 53 33 52Q41 51 42 43" fill="#b6ddfa"/>
              <path className="GrxndLandingTutor-spark" style={{animationDelay:"-.8s"}} d="M193 115Q194 120 199 121Q194 122 193 127Q192 122 187 121Q192 120 193 115" fill={lab?"#b7e5df":"#f2dba8"}/>
              {lab ? <circle className="GrxndLandingTutor-spark" style={{animationDelay:"-1.6s"}} cx="52" cy="124" r="2.5" fill="#c3e2fa"/> : (
                <g transform="translate(171 38) rotate(8)">
                  <rect x="-10" y="-10" width="21" height="23" rx="4" fill="#edf7ff" stroke="#82afd5" strokeWidth="1.8"/>
                  <path d="M-5 -4H5M-5 0H1" stroke="#8aafd0" strokeWidth="1.6"/>
                  <path className="GrxndLandingTutor-tick" strokeDasharray="20" d="M-4 6L-1 9L6 3" stroke="#62b5a1" strokeWidth="2.3" fill="none"/>
                </g>
              )}
            </>
          )}
          <g className="GrxndLandingTutor-wave">
            <path d="M72 100Q49 105 40 84" stroke={paint("arm")} strokeWidth="13" fill="none"/>
            <circle cx="40" cy="81" r="10" fill="#82c0f6"/>
            <path d="M33 80Q35 73 42 74" stroke="#a6d9fc" strokeWidth="3" fill="none"/>
          </g>
          <path className="GrxndLandingTutor-hold" d="M141 101Q164 104 171 82" stroke={paint("arm")} strokeWidth="13" fill="none"/>
          <g transform="rotate(-3 109 96)">
            <rect x="63" y="39" width="92" height="117" rx="17" fill={paint("back")}/>
            <rect x="68" y="42" width="81" height="107" rx="12" fill={paint("pages")}/>
            <path d="M78 141H140Q146 141 148 137M79 145H139" stroke="#c7ddf4" strokeWidth="1.4" fill="none"/>
            <path d="M100 133H118V164L109 158L100 164Z" fill="#79b4f0"/>
            <path d="M100 133H118V140H100Z" fill="#68a5e4"/>
            <path d="M83 32H136Q151 32 151 47V120Q151 135 136 135H78Q60 135 60 120V52Q60 32 83 32" fill={paint("cover")} stroke="#b6d7f2" strokeWidth="1.3"/>
            <path d="M85 32Q60 32 60 52V124Q60 143 75 149Q69 139 80 135H87Z" fill={paint("spine")}/>
            <path d="M60 58Q71 51 86 52V61Q70 60 60 68ZM60 104Q71 97 86 98V107Q72 106 60 113Z" fill="#b6e0ff"/>
            <path d="M86 35L87 131" stroke="#77afe4" strokeWidth="1.2" opacity=".35"/>
            <path d="M94 40H133Q142 40 143 48" stroke="#f6fbff" strokeWidth="2.8" opacity=".8" fill="none"/>
            <ellipse cx="96" cy="96" rx="7" ry="4.6" fill="#acd2f5"/>
            <ellipse cx="139" cy="96" rx="7" ry="4.6" fill="#acd2f5"/>
            {lab ? (
              <>
                <path d="M95 86Q102 75 109 85M125 85Q132 74 139 84" fill="none" stroke="#315e96" strokeWidth="4.3"/>
                <path d="M106 96Q117 100 129 95Q129 115 118 115Q108 115 106 96" fill="#315b91"/>
                <path d="M111 111Q117 104 125 110Q119 119 111 111" fill="#85bcec"/>
              </>
            ) : (
              <>
                <g className="GrxndLandingTutor-blink" fill="#315e96">
                  <ellipse cx="103" cy="86" rx="3.5" ry="5.5"/>
                  <ellipse cx="132" cy="86" rx="3.5" ry="5.5"/>
                </g>
                <path d={essay?"M98 74Q103 71 108 74M127 73Q132 70 137 73":"M97 74L108 76M127 73Q133 68 139 73"} stroke="#315e96" strokeWidth="2.5" fill="none"/>
                {essay && <g stroke="#517fac" strokeWidth="2" fill="#f6fbff" fillOpacity=".08">
                  <rect x="91" y="77" width="23" height="19" rx="8"/>
                  <rect x="120" y="77" width="23" height="19" rx="8"/>
                  <path d="M114 85Q117 82 120 85M91 84L86 81M143 84L148 81" fill="none"/>
                </g>}
                <path d={essay?"M108 101Q117 112 127 100":"M108 100Q118 113 129 99"} fill="none" stroke="#315e96" strokeWidth="3.3"/>
              </>
            )}
          </g>
          <g className="GrxndLandingTutor-hold">
            {lab ? <Flask/> : essay ? <Essay/> : <Calculator/>}
            <g transform={lab ? "translate(0 -8)" : undefined}>
              <circle cx="154" cy="101" r="9" fill="#80bdf3"/>
              <path d="M148 98Q151 94 157 95" stroke="#a4d6fb" strokeWidth="2.8" fill="none"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function Flask() {
  return (
    <g className="GrxndLandingTutor-flask">
      <g fill="#91d4cc">
        <circle className="GrxndLandingTutor-bubble" cx="172" cy="51" r="3"/>
        <circle className="GrxndLandingTutor-bubble" style={{animationDelay:"-.8s"}} cx="166" cy="52" r="4.2"/>
        <circle className="GrxndLandingTutor-bubble" style={{animationDelay:"-1.6s"}} cx="177" cy="52" r="2.6"/>
      </g>
      <path d="M164 57V70L151 91Q148 98 156 98H187Q195 98 191 91L178 70V57Z" fill="#e6f6ff" stroke="#84b6d9" strokeWidth="2"/>
      <path d="M161 79Q169 76 176 80Q181 82 184 79L190 92Q192 96 186 96H156Q151 96 154 91Z" fill="#8bd6cd"/>
      <path d="M161 79Q169 76 176 80Q181 82 184 79" stroke="#b9e8dc" strokeWidth="2" fill="none"/>
      <rect x="161" y="53" width="20" height="6" rx="3" fill="#c3e5fa" stroke="#84b6d9" strokeWidth="1.6"/>
      <g fill="#c6eee6">
        <circle cx="166" cy="88" r="2.5"/>
        <circle cx="175" cy="84" r="1.8"/>
        <circle cx="180" cy="90" r="2"/>
      </g>
    </g>
  );
}

function Essay() {
  return (
    <g transform="rotate(9 171 92)">
      <rect x="155" y="68" width="35" height="45" rx="5" fill="#b6d5ee"/>
      <rect x="152" y="65" width="35" height="45" rx="5" fill="#f5faff" stroke="#9fc4e4" strokeWidth="1.5"/>
      <path d="M159 74H172" stroke="#82b1da" strokeWidth="2.4"/>
      <path d="M159 80H180M159 85H180M159 90H173" stroke="#ccdeee" strokeWidth="2"/>
      <path d="M159 101Q164 94 166 100T172 98Q176 95 179 100" fill="none" stroke="#70a8de" strokeWidth="1.8"/>
      <g className="GrxndLandingTutor-pen">
        <g transform="rotate(32 169 100)">
          <rect x="165" y="59" width="8" height="36" rx="2" fill="#f2c777"/>
          <rect x="165" y="56" width="8" height="7" rx="2.5" fill="#eaa9a5"/>
          <rect x="165" y="62" width="8" height="4" fill="#b0cce2"/>
          <path d="M165 94H173L169 102Z" fill="#e9cba7"/>
          <path d="M167.4 99L169 102L170.6 99Z" fill="#4d7094"/>
        </g>
      </g>
    </g>
  );
}

function Calculator() {
  return (
    <g className="GrxndLandingTutor-calc">
      <g transform="rotate(9 172 86)">
        <rect x="155" y="65" width="37" height="49" rx="7" fill="#69a3df"/>
        <rect x="153" y="62" width="37" height="49" rx="7" fill="#a6d2f6" stroke="#82b6e4" strokeWidth="1.4"/>
        <rect x="158" y="68" width="27" height="13" rx="3" fill="#edf7ff"/>
        <text x="171.5" y="77.5" textAnchor="middle" fontSize="8.5" fontWeight="650" fontFamily="Arial" fill="#4777a5">2+3<tspan className="GrxndLandingTutor-answer">=5</tspan></text>
        {Array.from({length:9},(_,i)=>(
          <rect key={i} x={158+i%3*10} y={85+Math.floor(i/3)*8}
            width="7" height="5.5" rx="1.7" fill={i===8?"#f4d193":"#d9edff"}
            className={i===0||i===4?"GrxndLandingTutor-key":undefined}
            style={i===4?{animationDelay:"-.75s"}:undefined}/>
        ))}
      </g>
    </g>
  );
}
