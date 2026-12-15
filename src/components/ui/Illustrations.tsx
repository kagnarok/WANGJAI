/** Family-and-tree illustration used on the welcome and brand panels. */
export function TreeIllustration() {
  return (
    <svg className="tree" viewBox="0 0 320 190" aria-hidden="true">
      <ellipse cx="160" cy="182" rx="170" ry="26" fill="#ffffff2a" />
      <ellipse cx="160" cy="186" rx="120" ry="14" fill="#ffffff22" />
      <path
        d="M152 178c4-30 2-52-6-72M160 178c0-40 4-62 14-80M156 120c-14-10-30-12-44-8M170 112c12-10 28-14 42-10"
        stroke="#ffffffd0"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <g fill="#ffffff">
        <circle cx="160" cy="62" r="40" opacity=".55" />
        <circle cx="118" cy="82" r="32" opacity=".45" />
        <circle cx="204" cy="80" r="34" opacity=".45" />
        <circle cx="140" cy="44" r="26" opacity=".5" />
        <circle cx="186" cy="46" r="28" opacity=".5" />
        <circle cx="96" cy="106" r="18" opacity=".35" />
        <circle cx="228" cy="106" r="20" opacity=".35" />
      </g>
      <g fill="#3d2a9e" opacity=".7">
        <circle cx="212" cy="140" r="7" />
        <path d="M203 178v-22a9 9 0 0 1 18 0v22z" />
        <circle cx="234" cy="148" r="5.5" />
        <path d="M227 178v-16a7 7 0 0 1 14 0v16z" />
        <circle cx="254" cy="142" r="6.5" />
        <path d="M246 178v-20a8 8 0 0 1 16 0v20z" />
      </g>
    </svg>
  );
}

/** Simple face silhouette shown inside the face-scan frame. */
export function FaceIllustration() {
  return (
    <svg viewBox="0 0 220 260" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="110" cy="112" rx="52" ry="64" fill="#c9bcff" opacity=".6" />
      <path d="M30 260c4-50 38-74 80-74s76 24 80 74z" fill="#c9bcff" opacity=".6" />
      <circle cx="90" cy="108" r="5" fill="#6b4ef0" />
      <circle cx="130" cy="108" r="5" fill="#6b4ef0" />
      <path d="M95 140q15 12 30 0" stroke="#6b4ef0" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
