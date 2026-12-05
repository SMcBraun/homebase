/*
  HouseIllustration – the HomeBase picture (a house, sun, tree, and a to-do
  clipboard), drawn in code.

  PLAIN ENGLISH: A friendly picture that matches what the app is for: taking
  care of your home and checking off maintenance tasks.
  LOGIC: Plain SVG shapes (rectangles, circles, paths). The size comes from
  className, so each page can make it bigger or smaller.
  WHY WE NEED IT: Shared on the Dashboard, Sign in, and Sign up pages (a
  reusable component). Drawing it in code means no photo to download, which
  keeps the Lighthouse performance score high, and it is original artwork.
  LEARNING GAP: aria-hidden="true" tells screen readers to skip it, because it
  is decoration. The words on the page already say what the app does.
*/

type HouseIllustrationProps = {
  className?: string;
};

export default function HouseIllustration({ className }: HouseIllustrationProps) {
  return (
    <svg
      viewBox="0 0 320 200"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="262" cy="42" r="24" fill="#fbbf24" />
      <ellipse cx="72" cy="38" rx="30" ry="10" fill="#ffffff" opacity="0.85" />
      <ellipse cx="96" cy="30" rx="18" ry="8" fill="#ffffff" opacity="0.85" />
      <rect x="0" y="168" width="320" height="32" rx="8" fill="#4ade80" />
      <rect x="40" y="120" width="10" height="50" fill="#92400e" />
      <circle cx="45" cy="110" r="24" fill="#22c55e" />
      <circle cx="32" cy="122" r="14" fill="#16a34a" />
      <rect x="196" y="56" width="14" height="30" fill="#7f1d1d" />
      <rect x="100" y="98" width="130" height="72" rx="4" fill="#fffbeb" />
      <path d="M88 104 L165 46 L242 104 Z" fill="#b91c1c" />
      <path d="M88 104 L165 46 L242 104" fill="none" stroke="#7f1d1d" strokeWidth="4" strokeLinejoin="round" />
      <rect x="114" y="114" width="26" height="22" rx="2" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth="2" />
      <path d="M127 114 V136 M114 125 H140" stroke="#1e3a8a" strokeWidth="2" />
      <rect x="190" y="114" width="26" height="22" rx="2" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth="2" />
      <path d="M203 114 V136 M190 125 H216" stroke="#1e3a8a" strokeWidth="2" />
      <rect x="152" y="126" width="26" height="44" rx="3" fill="#1e40af" />
      <circle cx="172" cy="150" r="2.5" fill="#fbbf24" />
      <path d="M156 170 L174 170 L186 200 L144 200 Z" fill="#fde68a" />
      <rect x="250" y="112" width="46" height="58" rx="6" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
      <rect x="263" y="106" width="20" height="10" rx="3" fill="#f59e0b" />
      <path d="M257 128 l4 4 l8 -8" stroke="#16a34a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="273" y="125" width="16" height="3" rx="1.5" fill="#94a3b8" />
      <path d="M257 144 l4 4 l8 -8" stroke="#16a34a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="273" y="141" width="16" height="3" rx="1.5" fill="#94a3b8" />
      <rect x="258" y="157" width="10" height="3" rx="1.5" fill="#cbd5e1" />
      <rect x="273" y="157" width="16" height="3" rx="1.5" fill="#cbd5e1" />
    </svg>
  );
}
