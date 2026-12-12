// art.js — all of Cinderbound's artwork as inline SVG: card glyphs, room
// icons, the kiln-witch, and every creature that guards the spire.
// No image files, no emoji: shapes, gradients and glow only.

const GLYPH_PATHS = {
  flame: '<path d="M24 4 C30 14 38 18 38 29 a14 14 0 1 1 -28 0 C10 20 16 15 19 9 C21 13 23 15 25 16 C24 12 24 8 24 4 Z"/>',
  shield: '<path d="M24 4 L40 10 V24 C40 34 33 41 24 44 C15 41 8 34 8 24 V10 Z"/><path d="M24 11 V37 M15 16 C18 20 21 22 24 22 C27 22 30 20 33 16"/>',
  spark: '<path d="M26 4 L12 28 H22 L19 44 L37 19 H26 Z"/>',
  burst: '<path d="M24 4 V16 M24 32 V44 M4 24 H16 M32 24 H44 M10 10 L18 18 M30 30 L38 38 M38 10 L30 18 M18 30 L10 38"/><circle cx="24" cy="24" r="4"/>',
  blade: '<path d="M36 4 C34 18 28 30 16 38 L10 44 L6 40 L12 34 C20 24 28 14 36 4 Z"/><path d="M12 30 L20 38"/>',
  twin: '<path d="M16 6 C20 14 26 17 26 25 a10 10 0 1 1 -20 0 C6 18 11 14 13 10 C14 13 15 15 17 16 C16 12 16 9 16 6 Z"/><path d="M34 16 C37 21 41 23 41 29 a7 7 0 1 1 -14 0 C27 24 30 21 32 18 C33 20 34 21 35 22 C34 20 34 18 34 16 Z"/>',
  shard: '<path d="M24 3 L36 18 L28 45 L14 30 L16 12 Z"/><path d="M16 12 L28 45 M24 3 L20 26 L36 18"/>',
  plate: '<path d="M12 6 H36 L42 20 V38 H6 V20 Z"/><path d="M12 6 L24 18 L36 6 M6 38 L18 26 M42 38 L30 26"/>',
  veil: '<path d="M8 42 C8 24 14 8 24 5 C34 8 40 24 40 42 C34 36 30 42 24 37 C18 42 14 36 8 42 Z"/><circle cx="18" cy="20" r="2.4"/><circle cx="30" cy="20" r="2.4"/>',
  trap: '<path d="M6 38 H42 M10 38 L16 22 L22 38 L28 18 L34 38 L39 26"/><circle cx="24" cy="10" r="4"/>',
  crack: '<path d="M10 6 H38 V42 H10 Z"/><path d="M24 6 L20 18 L28 24 L21 34 L25 42 M20 18 L11 22 M28 24 L37 28"/>',
  dart: '<path d="M6 42 L34 14 M34 6 L42 6 L42 14 L34 14 M28 20 L20 16 L16 24 L24 28"/>',
  fist: '<path d="M14 44 V24 C14 18 18 15 21 17 V12 a4 4 0 0 1 8 0 V11 a4 4 0 0 1 8 1 V26 C37 36 31 44 24 44 Z"/><path d="M14 30 H37"/>',
  storm: '<path d="M14 6 L22 20 L13 20 L24 38 L20 24 L29 24 L22 42"/><path d="M34 8 L38 16 L33 16 L40 28 M8 14 L12 20 L7 20 L13 30"/>',
  wall: '<path d="M6 14 H42 V42 H6 Z M6 24 H42 M6 34 H42 M16 14 V24 M30 14 V24 M23 24 V34 M12 34 V42 M34 34 V42"/>',
  wind: '<path d="M6 18 H30 a6 6 0 1 0 -6 -6 M4 27 H36 a6 6 0 1 1 -6 6 M8 36 H24"/>',
  heart: '<path d="M24 42 C10 31 6 23 6 16 a9 9 0 0 1 18 -3 a9 9 0 0 1 18 3 C42 23 38 31 24 42 Z"/>',
  bellows: '<path d="M18 8 H30 L36 34 L24 42 L12 34 Z"/><path d="M18 8 L24 42 L30 8 M12 34 H36 M24 42 V46"/>',
  thorn: '<path d="M24 44 C24 30 24 18 24 6 M24 30 C16 28 11 22 10 14 C18 15 23 20 24 26 M24 22 C31 20 36 15 37 8 C30 9 25 14 24 19"/>',
  core: '<circle cx="24" cy="24" r="9"/><path d="M24 4 V12 M24 36 V44 M4 24 H12 M36 24 H44 M10 10 L16 16 M32 32 L38 38 M38 10 L32 16 M16 32 L10 38"/>',
  pyre: '<path d="M8 42 L40 26 M40 42 L8 26 M14 42 L34 30 M34 42 L14 30"/><path d="M24 4 C28 10 32 13 32 19 a8 8 0 1 1 -16 0 C16 14 20 11 21 7 C22 10 23 11 24 12 C24 9 24 6 24 4 Z"/>',
  kiln: '<path d="M10 42 V26 C10 14 16 8 24 8 C32 8 38 14 38 26 V42 Z"/><path d="M18 42 V32 a6 6 0 0 1 12 0 V42 M20 14 H28"/>',
  meteor: '<circle cx="30" cy="32" r="10"/><path d="M24 24 L8 8 M30 22 L18 6 M22 30 L6 20"/>',
  phoenix: '<path d="M24 44 C20 34 12 30 5 32 C10 24 16 20 20 20 C18 13 20 7 24 4 C28 7 30 13 28 20 C32 20 38 24 43 32 C36 30 28 34 24 44 Z"/>',
  star: '<path d="M24 4 L29 18 L44 19 L32 28 L36 43 L24 35 L12 43 L16 28 L4 19 L19 18 Z"/>',
  vase: '<path d="M18 6 H30 C30 12 36 15 36 25 a12 12 0 1 1 -24 0 C12 15 18 12 18 6 Z"/><path d="M16 26 H32"/>',
  bell: '<path d="M24 6 a14 14 0 0 1 14 14 c0 9 3 12 5 14 H5 c2 -2 5 -5 5 -14 a14 14 0 0 1 14 -14 Z"/><circle cx="24" cy="41" r="3.4"/>',
  eye: '<path d="M3 24 C10 12 17 8 24 8 C31 8 38 12 45 24 C38 36 31 40 24 40 C17 40 10 36 3 24 Z"/><circle cx="24" cy="24" r="7"/>',
  coin: '<circle cx="24" cy="24" r="17"/><path d="M24 14 V34 M30 18 C28 15 20 15 19 19 C18 24 30 23 30 28 C30 33 20 33 18 29"/>',
  key: '<circle cx="15" cy="24" r="9"/><path d="M23 24 H44 M36 24 V33 M43 24 V30"/>',
  hourglass: '<path d="M13 5 H35 M13 43 H35 M16 5 C16 16 32 18 32 24 C32 30 16 32 16 43 M32 5 C32 16 16 18 16 24 C16 30 32 32 32 43"/>',
  horns: '<path d="M10 6 C8 18 13 26 24 27 C35 26 40 18 38 6 C34 14 30 17 24 17 C18 17 14 14 10 6 Z"/><circle cx="18" cy="36" r="2.4"/><circle cx="30" cy="36" r="2.4"/><path d="M17 42 C21 45 27 45 31 42"/>',
  campfire: '<path d="M24 6 C29 13 34 16 34 23 a10 10 0 1 1 -20 0 C14 17 19 14 21 9 C22 12 23 14 24 15 C24 12 24 9 24 6 Z"/><path d="M8 42 L40 34 M40 42 L8 34"/>',
  question: '<path d="M16 15 a8 8 0 1 1 12 7 C25 24 24 26 24 31"/><circle cx="24" cy="39" r="2.6"/>',
  chest: '<path d="M7 20 C7 12 14 8 24 8 C34 8 41 12 41 20 V40 H7 Z"/><path d="M7 20 H41 M20 20 V29 H28 V20"/>',
};

export function glyphSvg(name, cls = 'glyph') {
  const body = GLYPH_PATHS[name] || GLYPH_PATHS.spark;
  return `<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Creature silhouettes, drawn in a 200x200 box. `hue` drives the body
// gradient; eyes and cores always glow ember-orange.
function creatureBody(kind, hue) {
  const dark = `hsl(${hue} 38% 20%)`;
  const mid = `hsl(${hue} 52% 34%)`;
  const light = `hsl(${hue} 72% 55%)`;
  const glow = '#ffb347';
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${glow}"/>`;
  switch (kind) {
    case 'imp':
      return `<path d="M62 58 C46 40 40 22 44 8 C56 20 66 30 76 36 Z" fill="${mid}"/>
        <path d="M138 58 C154 40 160 22 156 8 C144 20 134 30 124 36 Z" fill="${mid}"/>
        <ellipse cx="100" cy="112" rx="52" ry="62" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <ellipse cx="100" cy="132" rx="30" ry="36" fill="${mid}" opacity="0.65"/>
        ${eye(80, 96, 6)}${eye(120, 96, 6)}
        <path d="M78 122 C90 134 110 134 122 122 L114 132 L106 124 L98 133 L90 124 L84 131 Z" fill="#f5e6cf"/>
        <path d="M52 150 C30 160 22 178 30 192 C40 178 52 172 62 172 Z" fill="${mid}"/>
        <path d="M148 150 C170 160 178 178 170 192 C160 178 148 172 138 172 Z" fill="${mid}"/>`;
    case 'bat':
      return `<path d="M96 92 C60 52 26 44 6 58 C20 72 18 88 8 104 C28 102 36 114 34 130 C54 118 78 120 96 132 Z" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M104 92 C140 52 174 44 194 58 C180 72 182 88 192 104 C172 102 164 114 166 130 C146 118 122 120 104 132 Z" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <ellipse cx="100" cy="118" rx="30" ry="44" fill="${mid}"/>
        <path d="M78 84 L70 56 L92 72 Z" fill="${mid}"/><path d="M122 84 L130 56 L108 72 Z" fill="${mid}"/>
        ${eye(88, 108, 5)}${eye(112, 108, 5)}
        <path d="M88 128 L94 140 L100 130 L106 140 L112 128 Z" fill="#f5e6cf"/>`;
    case 'hound':
      return `<path d="M34 128 C20 104 24 76 44 62 L58 92 C48 104 46 118 50 132 Z" fill="${dark}"/>
        <ellipse cx="104" cy="126" rx="62" ry="40" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M140 100 L186 78 C196 74 200 86 192 96 L162 124 C150 120 142 112 140 100 Z" fill="${mid}"/>
        <path d="M146 92 L138 58 L164 78 Z" fill="${mid}"/>
        ${eye(172, 92, 5)}
        <path d="M176 104 L190 100 L184 114 L172 112 Z" fill="#f5e6cf"/>
        <path d="M60 158 L54 190 H70 L74 162 Z" fill="${dark}"/><path d="M128 160 L126 190 H142 L144 160 Z" fill="${dark}"/>
        <path d="M76 92 C84 78 96 74 104 80 C96 86 92 94 92 102 C84 100 78 97 76 92 Z" fill="${glow}" opacity="0.85"/>
        <path d="M104 88 C112 76 124 72 130 78 C123 84 120 91 120 98 C113 97 107 94 104 88 Z" fill="#ff8a3d" opacity="0.8"/>`;
    case 'sprout':
      return `<path d="M100 190 C98 150 98 122 100 96" stroke="${mid}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M100 128 C70 130 50 112 46 84 C74 84 94 100 100 122 Z" fill="${mid}"/>
        <path d="M100 112 C128 116 150 100 156 72 C128 70 106 86 100 106 Z" fill="${light}"/>
        <circle cx="100" cy="72" r="34" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M100 44 C106 30 118 24 130 28 C124 40 112 46 100 44 Z" fill="${light}"/>
        ${eye(86, 70, 5)}${eye(114, 70, 5)}
        <path d="M88 88 C96 94 104 94 112 88" stroke="#f5e6cf" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="100" cy="72" r="46" fill="none" stroke="${glow}" stroke-width="2" opacity="0.35"/>`;
    case 'snail':
      return `<path d="M26 182 C60 160 130 158 172 176 C186 182 182 194 164 194 H44 C26 194 16 190 26 182 Z" fill="${mid}"/>
        <circle cx="92" cy="112" r="66" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M92 112 m-46 0 a46 46 0 1 1 46 46 a32 32 0 1 0 -32 -32 a19 19 0 1 1 19 19" fill="none" stroke="${glow}" stroke-width="6" opacity="0.75"/>
        <path d="M158 158 C166 128 176 108 190 96" stroke="${mid}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M146 162 C148 136 154 118 164 104" stroke="${mid}" stroke-width="10" fill="none" stroke-linecap="round"/>
        ${eye(192, 92, 6)}${eye(166, 100, 5)}`;
    case 'wraith':
      return `<path d="M100 22 C138 22 158 56 158 104 L158 182 L132 158 L112 184 L96 158 L76 184 L58 158 L42 182 L42 104 C42 56 62 22 100 22 Z" fill="${dark}" stroke="${light}" stroke-width="3" opacity="0.96"/>
        <path d="M70 30 L82 6 L94 26 L106 4 L116 26 L130 10 L132 34 C112 24 88 24 70 30 Z" fill="${light}" opacity="0.8"/>
        ${eye(78, 86, 7)}${eye(122, 86, 7)}
        <ellipse cx="100" cy="122" rx="13" ry="20" fill="#0d0a12"/>
        <path d="M56 130 C38 138 28 152 30 168 C44 160 54 150 60 140 Z" fill="${mid}"/>
        <path d="M144 130 C162 138 172 152 170 168 C156 160 146 150 140 140 Z" fill="${mid}"/>`;
    case 'crab':
      return `<path d="M44 176 L18 196 M56 158 L24 168 M146 158 L178 168 M158 176 L186 196" stroke="${mid}" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="100" cy="130" rx="66" ry="46" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M52 108 C66 88 134 88 148 108 C128 98 72 98 52 108 Z" fill="${mid}"/>
        <path d="M40 96 C16 84 6 60 18 40 C38 44 52 62 52 84 C58 70 70 64 80 70 C66 84 52 92 40 96 Z" fill="${mid}" stroke="${light}" stroke-width="3"/>
        <path d="M160 96 C184 84 194 60 182 40 C162 44 148 62 148 84 C142 70 130 64 120 70 C134 84 148 92 160 96 Z" fill="${mid}" stroke="${light}" stroke-width="3"/>
        <path d="M84 92 V68 M116 92 V68" stroke="${mid}" stroke-width="8" stroke-linecap="round"/>
        ${eye(84, 62, 7)}${eye(116, 62, 7)}
        <path d="M76 142 C90 152 110 152 124 142" stroke="#f5e6cf" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'golem':
      return `<path d="M52 78 L34 150 L58 156 L66 96 Z" fill="${dark}"/><path d="M148 78 L166 150 L142 156 L134 96 Z" fill="${dark}"/>
        <path d="M58 60 L142 60 L152 178 L48 178 Z" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M58 60 L100 44 L142 60 L138 84 L62 84 Z" fill="${mid}"/>
        ${eye(82, 72, 5)}${eye(118, 72, 5)}
        <path d="M78 178 V126 a22 22 0 0 1 44 0 V178 Z" fill="#160d10" stroke="${light}" stroke-width="3"/>
        <path d="M100 168 C90 152 84 144 86 130 C92 140 96 142 100 142 C100 134 102 126 106 120 C112 132 118 140 116 152 C114 162 108 168 100 168 Z" fill="${glow}"/>
        <path d="M62 178 L58 196 H86 L88 178 Z" fill="${dark}"/><path d="M112 178 L114 196 H142 L138 178 Z" fill="${dark}"/>`;
    case 'knight':
      return `<path d="M100 14 C118 30 124 48 122 66 L78 66 C76 48 82 30 100 14 Z" fill="${mid}"/>
        <path d="M100 14 C112 2 130 0 142 8 C128 12 116 20 108 32 Z" fill="${light}"/>
        <path d="M84 52 H116 V66 H84 Z" fill="#0d0a12"/>
        ${eye(92, 59, 3.4)}${eye(108, 59, 3.4)}
        <path d="M66 78 L134 78 L146 178 L54 178 Z" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <path d="M100 78 V178 M66 104 H138" stroke="${mid}" stroke-width="5"/>
        <path d="M138 96 L186 44 L192 50 L152 112 Z" fill="${light}"/>
        <path d="M30 104 L66 92 V142 C66 162 50 174 34 180 C26 156 26 128 30 104 Z" fill="${mid}" stroke="${light}" stroke-width="3"/>
        <path d="M48 112 L52 138 L44 152 L40 128 Z" fill="${glow}"/>`;
    case 'saint':
      return `<circle cx="100" cy="40" r="30" fill="none" stroke="${glow}" stroke-width="5" opacity="0.85"/>
        <path d="M100 52 C126 52 140 76 142 108 L154 190 H46 L58 108 C60 76 74 52 100 52 Z" fill="${dark}" stroke="${light}" stroke-width="3"/>
        <ellipse cx="100" cy="84" rx="24" ry="30" fill="#e8d9bd"/>
        ${eye(90, 82, 3.6)}${eye(110, 82, 3.6)}
        <path d="M90 102 C96 107 104 107 110 102" stroke="#7a5a34" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M142 118 L172 150" stroke="${light}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="178" cy="162" r="17" fill="${mid}" stroke="${glow}" stroke-width="3"/>
        <path d="M178 150 C184 142 188 136 186 128 C192 136 192 146 186 152 Z" fill="${glow}"/>
        <path d="M74 140 H126 M100 122 V168" stroke="${glow}" stroke-width="4" opacity="0.7"/>`;
    case 'kiln':
      return `<path d="M30 190 V118 C30 58 60 26 100 26 C140 26 170 58 170 118 V190 Z" fill="${dark}" stroke="${light}" stroke-width="4"/>
        <path d="M84 30 L88 4 H112 L116 30 Z" fill="${mid}"/>
        <path d="M44 190 V140 C44 96 66 66 100 66 C134 66 156 96 156 140 V190" fill="none" stroke="${mid}" stroke-width="5"/>
        ${eye(72, 96, 7)}${eye(128, 96, 7)}
        <path d="M66 190 V142 a34 34 0 0 1 68 0 V190 Z" fill="#140a0c" stroke="${glow}" stroke-width="3"/>
        <path d="M100 186 C84 164 76 150 80 128 C88 142 94 146 100 146 C100 134 104 122 110 112 C120 130 128 144 124 162 C120 176 112 186 100 186 Z" fill="${glow}"/>
        <path d="M30 130 C10 138 2 156 6 176 C18 164 28 154 34 144 Z" fill="${mid}"/>
        <path d="M170 130 C190 138 198 156 194 176 C182 164 172 154 166 144 Z" fill="${mid}"/>
        <path d="M52 62 L66 84 L56 104 M148 62 L134 84 L144 104" stroke="${glow}" stroke-width="3" fill="none" opacity="0.65"/>`;
    default:
      return `<ellipse cx="100" cy="116" rx="56" ry="66" fill="${dark}" stroke="${light}" stroke-width="3"/>
        ${eye(80, 100, 6)}${eye(120, 100, 6)}`;
  }
}

export function enemyArt(kind, hue, cls = 'enemy-art') {
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">${creatureBody(kind, hue)}</svg>`;
}

// The kiln-witch: hooded cloak, ember staff, a satchel of fired cards.
export function playerArt(cls = 'player-art') {
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M100 30 C128 30 142 58 144 92 L156 188 H44 L56 92 C58 58 72 30 100 30 Z" fill="#2c1a2e" stroke="#c97b4a" stroke-width="3"/>
    <path d="M100 30 C118 14 140 12 154 24 C138 26 124 34 114 48 Z" fill="#3d2440"/>
    <ellipse cx="100" cy="76" rx="25" ry="30" fill="#e8c39a"/>
    <path d="M72 66 C78 44 122 44 128 66 C114 56 86 56 72 66 Z" fill="#241326"/>
    <circle cx="90" cy="76" r="3.6" fill="#2c1a2e"/><circle cx="110" cy="76" r="3.6" fill="#2c1a2e"/>
    <path d="M91 94 C97 99 103 99 109 94" stroke="#8a5a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M58 118 C76 132 124 132 142 118 L148 150 C122 164 78 164 52 150 Z" fill="#4a2b3a"/>
    <path d="M150 188 L166 62" stroke="#7a4a28" stroke-width="7" stroke-linecap="round"/>
    <circle cx="168" cy="50" r="17" fill="#ff8a3d"/>
    <circle cx="168" cy="50" r="26" fill="none" stroke="#ffb347" stroke-width="3" opacity="0.55"/>
    <path d="M168 38 C174 46 176 52 172 60 C166 54 164 46 168 38 Z" fill="#ffe1a8"/>
    <rect x="34" y="128" width="30" height="42" rx="5" transform="rotate(-14 49 149)" fill="#f0d9ae" stroke="#b07a3f" stroke-width="3"/>
    <rect x="44" y="124" width="30" height="42" rx="5" transform="rotate(6 59 145)" fill="#f7e8c4" stroke="#b07a3f" stroke-width="3"/>
    <path d="M59 134 C64 141 67 145 65 151 a6 6 0 1 1 -12 0 C53 145 57 141 59 134 Z" fill="#ff8a3d"/>
  </svg>`;
}
