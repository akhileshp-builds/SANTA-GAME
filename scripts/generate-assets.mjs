import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'public', 'assets', 'images');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
const FONT_DIR = path.join(ROOT, 'public', 'assets', 'fonts');

for (const dir of [IMG_DIR, AUDIO_DIR, FONT_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeSvg(filename, width, height, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
${body}
</svg>\n`;
  fs.writeFileSync(path.join(IMG_DIR, filename), svg, 'utf8');
}

// ============================================================================
// 1. HIGH-CRAFT ILLUSTRATED SANTA SPRITES (128x136)
//    6-frame smooth run cycle + jump + slide + hurt
// ============================================================================
function furTrimScallops(x1, y, x2, count, radius = 6) {
  const step = (x2 - x1) / count;
  let circles = '';
  for (let i = 0; i <= count; i++) {
    const cx = x1 + i * step;
    circles += `<circle cx="${cx.toFixed(1)}" cy="${y}" r="${radius}" fill="url(#furGrad)"/>`;
  }
  return circles;
}

function createSantaSvg(pose, frame = 0) {
  const defs = `
  <defs>
    <linearGradient id="coatVelvet" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="#ff4757"/>
      <stop offset="50%" stop-color="#d90429"/>
      <stop offset="100%" stop-color="#7f0618"/>
    </linearGradient>
    <linearGradient id="coatShadow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#b90422"/>
      <stop offset="100%" stop-color="#5e0311"/>
    </linearGradient>
    <radialGradient id="furGrad" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <radialGradient id="skinGrad" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffe5d9"/>
      <stop offset="70%" stop-color="#ffcdb2"/>
      <stop offset="100%" stop-color="#f4a28c"/>
    </radialGradient>
    <linearGradient id="sackRich" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e09145"/>
      <stop offset="55%" stop-color="#b56527"/>
      <stop offset="100%" stop-color="#6b3410"/>
    </linearGradient>
    <linearGradient id="goldBuckle" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff3b0"/>
      <stop offset="50%" stop-color="#ffd166"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <linearGradient id="bootGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#18181b"/>
      <stop offset="100%" stop-color="#09090b"/>
    </linearGradient>
  </defs>`;

  if (pose === 'slide') {
    return `${defs}
  <!-- Ground Snow Spray Shadow -->
  <ellipse cx="64" cy="127" rx="48" ry="7" fill="rgba(7,19,36,0.28)"/>
  <circle cx="16" cy="118" r="6" fill="#ffffff" opacity="0.75"/>
  <circle cx="24" cy="110" r="4.5" fill="#e0f2fe" opacity="0.8"/>

  <!-- Trailing Gift Sack -->
  <g transform="translate(0, 6) rotate(-14 30 88)">
    <ellipse cx="28" cy="86" rx="22" ry="17" fill="url(#sackRich)" stroke="#52260a" stroke-width="2"/>
    <path d="M16 74 Q28 80 40 74" fill="none" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="14" y="64" width="12" height="11" rx="2" fill="#2ec4b6" transform="rotate(-15 20 69)"/>
    <rect x="18.5" y="64" width="3" height="11" fill="#ffd166" transform="rotate(-15 20 69)"/>
  </g>

  <!-- Stretched Sliding Legs & Boots -->
  <g transform="translate(64, 102)">
    <rect x="-4" y="-6" width="38" height="15" rx="7" fill="url(#coatShadow)"/>
    <path d="M26 -9 H46 C51 -9 53 -2 50 5 C47 11 40 12 26 11 Z" fill="url(#bootGrad)"/>
    <rect x="24" y="-10" width="8" height="21" rx="4" fill="url(#furGrad)"/>
    <path d="M35 -5 H46" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- Tilted Torso -->
  <g transform="rotate(-16 62 94)">
    <ellipse cx="60" cy="94" rx="26" ry="20" fill="url(#coatVelvet)" stroke="#7f0618" stroke-width="1.5"/>
    <path d="M56 75 V113" stroke="#18181b" stroke-width="8.5"/>
    <rect x="50" y="88" width="12" height="12" rx="3" fill="none" stroke="url(#goldBuckle)" stroke-width="3.5"/>
    ${furTrimScallops(76, 86, 82, 3, 5.5)}
  </g>

  <!-- Expressive Head -->
  <g transform="translate(86, 68)">
    <circle cx="0" cy="0" r="17" fill="url(#skinGrad)"/>
    <!-- Rosy Cheek & Gleaming Eye -->
    <ellipse cx="8" cy="4" rx="4.5" ry="3" fill="#fb7185" opacity="0.65"/>
    <circle cx="7" cy="-3" r="2.7" fill="#0f172a"/>
    <circle cx="7.9" cy="-4" r="1" fill="#ffffff"/>
    <path d="M3 -8 Q8 -10 12 -7" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Big Curled Beard streaming back -->
    <path d="M-10 4 Q4 10 14 2 Q12 22 -8 24 Q-26 22 -24 10 Z" fill="url(#furGrad)"/>
    <!-- Mustache -->
    <path d="M0 3 Q8 0 14 5 Q8 9 0 6 Z" fill="#ffffff"/>
    <!-- Nose -->
    <circle cx="13" cy="1" r="4" fill="#ff758f"/>
    <!-- Flowing Santa Hat -->
    <path d="M-16 -6 Q-2 -26 16 -8 L-20 -2 Q-34 -8 -32 -18 Z" fill="url(#coatVelvet)"/>
    ${furTrimScallops(-15, -6, 15, 5, 5)}
    <circle cx="-34" cy="-18" r="6.5" fill="url(#furGrad)"/>
  </g>

  <!-- Leading Arm & Cozy Mitten -->
  <g transform="translate(68, 86) rotate(-8)">
    <rect x="0" y="-5" width="24" height="11" rx="5.5" fill="url(#coatVelvet)"/>
    <circle cx="22" cy="0.5" r="5.5" fill="url(#furGrad)"/>
    <circle cx="29" cy="0.5" r="6.5" fill="#16a34a"/>
    <circle cx="30" cy="-2" r="2" fill="rgba(255,255,255,0.35)"/>
  </g>
`;
  }

  // 6 smooth run frames + jump + hurt
  const configs = {
    run0: { lLeg: -34, rLeg: 32, lArm: -28, rArm: 28, bob: 0, lean: 6, hatTip: -4, sackY: 0 },
    run1: { lLeg: -18, rLeg: 16, lArm: -14, rArm: 14, bob: -4, lean: 7, hatTip: -7, sackY: -3 },
    run2: { lLeg: 6, rLeg: -6, lArm: 6, rArm: -6, bob: -6, lean: 6, hatTip: -3, sackY: -4 },
    run3: { lLeg: 32, rLeg: -34, lArm: 28, rArm: -28, bob: 0, lean: 6, hatTip: 2, sackY: 0 },
    run4: { lLeg: 16, rLeg: -18, lArm: 14, rArm: -14, bob: -4, lean: 7, hatTip: -2, sackY: -3 },
    run5: { lLeg: -6, rLeg: 6, lArm: -6, rArm: 6, bob: -6, lean: 6, hatTip: -5, sackY: -4 },
    jump: { lLeg: -38, rLeg: 26, lArm: -55, rArm: -42, bob: -7, lean: -4, hatTip: 8, sackY: -5 },
    hurt: { lLeg: -18, rLeg: 22, lArm: -62, rArm: -50, bob: 2, lean: -10, hatTip: 14, sackY: 4 }
  };

  const cfg = configs[pose === 'run' ? `run${frame}` : pose] || configs.run0;
  const dy = cfg.bob;

  return `${defs}
  <!-- Ground Shadow -->
  <ellipse cx="64" cy="129" rx="${pose === 'jump' ? 20 : 28}" ry="5.5" fill="rgba(7,19,36,0.26)"/>

  <!-- Main Character Tilt Group -->
  <g transform="translate(0, ${dy}) rotate(${cfg.lean} 64 88)">

    <!-- Back Arm (behind torso) -->
    <g transform="translate(68, 66) rotate(${cfg.lArm})">
      <rect x="-5" y="0" width="11" height="22" rx="5.5" fill="url(#coatShadow)"/>
      <circle cx="0.5" cy="22" r="5.5" fill="url(#furGrad)"/>
      <circle cx="0.5" cy="28" r="6" fill="#15803d"/>
    </g>

    <!-- Overflowing Gift Sack on Back -->
    <g transform="translate(0, ${cfg.sackY})">
      <ellipse cx="34" cy="70" rx="20" ry="24" transform="rotate(-14 34 70)" fill="url(#sackRich)" stroke="#52260a" stroke-width="2"/>
      <!-- Sack Tie & Ruffle -->
      <path d="M28 47 Q38 54 45 62" fill="none" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Peeking Candy Cane -->
      <path d="M23 48 V36 A5 5 0 0 1 33 36" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <path d="M23 48 V36 A5 5 0 0 1 33 36" fill="none" stroke="#ef233c" stroke-width="5" stroke-dasharray="3 3" stroke-linecap="round"/>
      <!-- Peeking Present -->
      <rect x="17" y="42" width="13" height="13" rx="2.5" transform="rotate(-18 23 48)" fill="#2ec4b6" stroke="#0f766e" stroke-width="1"/>
      <rect x="22" y="42" width="3.5" height="13" transform="rotate(-18 23 48)" fill="#ffd166"/>
    </g>

    <!-- Back Leg -->
    <g transform="translate(56, 94) rotate(${cfg.lLeg})">
      <rect x="-7" y="0" width="14" height="21" rx="5" fill="url(#coatShadow)"/>
      <path d="M-8 18 H10 C13 18 14 23 12 29 C10 33 -8 33 -9 29 Z" fill="url(#bootGrad)"/>
      <rect x="-9" y="16" width="18" height="6" rx="3" fill="url(#furGrad)"/>
    </g>

    <!-- Front Leg -->
    <g transform="translate(68, 94) rotate(${cfg.rLeg})">
      <rect x="-7" y="0" width="14" height="21" rx="5" fill="#d90429"/>
      <path d="M-8 18 H12 C16 18 17 24 14 29 C11 33 -8 33 -9 29 Z" fill="url(#bootGrad)"/>
      <path d="M1 24 H11" stroke="rgba(255,255,255,0.3)" stroke-width="2" stroke-linecap="round"/>
      <rect x="-9" y="16" width="18" height="6" rx="3" fill="url(#furGrad)"/>
    </g>

    <!-- Velvet Coat Torso -->
    <path d="M40 60 Q64 48 86 60 L92 97 Q66 106 37 97 Z" fill="url(#coatVelvet)" stroke="#7f0618" stroke-width="1.5"/>
    <!-- Coat Highlight -->
    <path d="M46 65 Q56 60 62 64 L59 92 Q48 93 43 90 Z" fill="rgba(255,255,255,0.12)"/>
    <!-- Vertical Center Fur Placket -->
    ${furTrimScallops(66, 62, 66, 1, 5.5)}
    <rect x="61" y="57" width="10" height="40" rx="5" fill="url(#furGrad)"/>
    <!-- Bottom Fluffy Coat Hem -->
    ${furTrimScallops(40, 97, 89, 6, 6.5)}

    <!-- Leather Belt & Golden Buckle -->
    <rect x="39" y="78" width="51" height="9.5" rx="3" fill="#18181b"/>
    <rect x="59" y="75.5" width="15" height="14.5" rx="3.5" fill="url(#goldBuckle)" stroke="#92400e" stroke-width="1.2"/>
    <rect x="63.5" y="79.5" width="6" height="6.5" rx="1.5" fill="#18181b"/>

    <!-- Expressive Santa Head -->
    <g transform="translate(65, 39)">
      <circle cx="0" cy="0" r="18" fill="url(#skinGrad)"/>
      <!-- Rosy Cheek -->
      <ellipse cx="10" cy="4" rx="4.5" ry="3" fill="#fb7185" opacity="0.65"/>
      <!-- Eyes & Eyebrows -->
      ${pose === 'hurt'
        ? `<path d="M5 -6 L11 -1 M11 -6 L5 -1" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
           <circle cx="9" cy="11" r="3.5" fill="#7f0618"/>`
        : `<circle cx="9" cy="-4" r="2.8" fill="#0f172a"/>
           <circle cx="9.9" cy="-5" r="1" fill="#ffffff"/>
           <path d="M4 -10 Q9 -13 14 -9" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>`}
      <!-- Fluffy Layered Beard -->
      <path d="M-15 3 Q0 12 16 3 Q20 22 4 28 Q-14 28 -18 14 Z" fill="url(#furGrad)"/>
      <circle cx="-8" cy="17" r="7" fill="#ffffff" opacity="0.7"/>
      <circle cx="6" cy="18" r="7" fill="#ffffff" opacity="0.7"/>
      <!-- Curled Mustache -->
      <path d="M0 3 Q9 -1 17 4 Q11 10 1 6 Z" fill="#ffffff"/>
      <path d="M-12 5 Q-5 1 1 5 Q-4 10 -12 5 Z" fill="#f8fafc"/>
      <!-- Warm Red Nose -->
      <circle cx="15" cy="1" r="4.3" fill="#ff6b81"/>
      <circle cx="16" cy="-0.3" r="1.3" fill="rgba(255,255,255,0.65)"/>

      <!-- Iconic Red Velvet Santa Hat -->
      <g transform="rotate(${cfg.hatTip} 0 -12)">
        <path d="M-18 -9 Q-3 -33 17 -11 L-22 -5 Q-35 -9 -32 -20 Z" fill="url(#coatVelvet)" stroke="#7f0618" stroke-width="1.2"/>
        ${furTrimScallops(-17, -9, 16, 5, 5.5)}
        <circle cx="-34" cy="-20" r="7" fill="url(#furGrad)"/>
      </g>
    </g>

    <!-- Front Arm & Cozy Green Mitten -->
    <g transform="translate(54, 65) rotate(${cfg.rArm})">
      <rect x="-5.5" y="0" width="11.5" height="22" rx="5.5" fill="url(#coatVelvet)" stroke="#7f0618" stroke-width="1"/>
      <circle cx="0.5" cy="21" r="6" fill="url(#furGrad)"/>
      <circle cx="0.5" cy="28" r="6.5" fill="#16a34a"/>
      <circle cx="-1.5" cy="26" r="2" fill="rgba(255,255,255,0.35)"/>
    </g>
  </g>
`;
}

for (let i = 0; i < 6; i++) {
  writeSvg(`santa-run-${i + 1}.svg`, 128, 136, createSantaSvg('run', i));
}
writeSvg('santa-jump.svg', 128, 136, createSantaSvg('jump'));
writeSvg('santa-slide.svg', 128, 136, createSantaSvg('slide'));
writeSvg('santa-hurt.svg', 128, 136, createSantaSvg('hurt'));

// ============================================================================
// 2. COLLECTIBLES: Vivid Jewel-Toned Gifts, Star Coin, Golden Time Bell
// ============================================================================
function createGiftSvg(box1, box2, box3, ribbon1, ribbon2) {
  return `
  <defs>
    <linearGradient id="gBox" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${box1}"/>
      <stop offset="60%" stop-color="${box2}"/>
      <stop offset="100%" stop-color="${box3}"/>
    </linearGradient>
    <linearGradient id="gRib" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${ribbon1}"/>
      <stop offset="100%" stop-color="${ribbon2}"/>
    </linearGradient>
    <radialGradient id="gGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/>
      <stop offset="60%" stop-color="#fde047" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="34" r="31" fill="url(#gGlow)"/>
  <rect x="12" y="22" width="40" height="33" rx="6" fill="url(#gBox)" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>
  <rect x="9" y="15" width="46" height="11" rx="4" fill="${box1}" stroke="rgba(0,0,0,0.22)" stroke-width="1"/>
  <rect x="27.5" y="15" width="9" height="40" fill="url(#gRib)"/>
  <rect x="12" y="34" width="40" height="7.5" fill="url(#gRib)"/>
  <!-- Silky Bow -->
  <ellipse cx="24" cy="11.5" rx="9" ry="5.5" transform="rotate(-22 24 11.5)" fill="url(#gRib)" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
  <ellipse cx="40" cy="11.5" rx="9" ry="5.5" transform="rotate(22 40 11.5)" fill="url(#gRib)" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
  <circle cx="32" cy="13.5" r="4.5" fill="${ribbon1}"/>
  <rect x="15" y="25" width="4.5" height="20" rx="2.2" fill="rgba(255,255,255,0.42)"/>
`;
}

writeSvg('gift-red.svg', 64, 64, createGiftSvg('#ff4757', '#e11d48', '#881337', '#fef08a', '#f59e0b'));
writeSvg('gift-green.svg', 64, 64, createGiftSvg('#34d399', '#059669', '#064e3b', '#ff6b81', '#e11d48'));
writeSvg('gift-gold.svg', 64, 64, createGiftSvg('#fde047', '#f59e0b', '#b45309', '#ff4757', '#be123c'));

writeSvg('coin-star.svg', 48, 48, `
  <defs>
    <radialGradient id="coinG" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="45%" stop-color="#fde047"/>
      <stop offset="100%" stop-color="#d97706"/>
    </radialGradient>
  </defs>
  <circle cx="24" cy="24" r="22" fill="rgba(253,224,71,0.22)"/>
  <circle cx="24" cy="24" r="18" fill="url(#coinG)" stroke="#92400e" stroke-width="2"/>
  <circle cx="24" cy="24" r="14" fill="none" stroke="#fff7d6" stroke-width="1.5" stroke-dasharray="3 2"/>
  <polygon points="24,11 27.6,19 36,20 29.8,25.8 31.4,34 24,29.8 16.6,34 18.2,25.8 12,20 20.4,19" fill="#ffffff"/>
`);

writeSvg('time-bell.svg', 56, 56, `
  <defs>
    <linearGradient id="bellG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="45%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>
  <circle cx="28" cy="28" r="26" fill="rgba(251,191,36,0.26)"/>
  <path d="M28 10 C18 10 15 20 14 33 L10 39 L46 39 L42 33 C41 20 38 10 28 10 Z" fill="url(#bellG)" stroke="#78350f" stroke-width="2"/>
  <circle cx="28" cy="42" r="5" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
  <ellipse cx="21" cy="11" rx="7.5" ry="3.8" transform="rotate(-25 21 11)" fill="#10b981"/>
  <ellipse cx="35" cy="11" rx="7.5" ry="3.8" transform="rotate(25 35 11)" fill="#10b981"/>
  <circle cx="28" cy="12" r="3.4" fill="#ef233c"/>
  <circle cx="23" cy="22" r="2.8" fill="rgba(255,255,255,0.75)"/>
`);

// ============================================================================
// 3. UPGRADED OBSTACLES: Rich Snowman, Frosted Boulder, Lit Pine, Crystals
// ============================================================================
writeSvg('obs-snowman.svg', 86, 104, `
  <defs>
    <radialGradient id="snowBall" cx="35%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#e0f2fe"/>
      <stop offset="100%" stop-color="#7dd3fc"/>
    </radialGradient>
  </defs>
  <ellipse cx="43" cy="99" rx="28" ry="5.5" fill="rgba(7,19,36,0.25)"/>
  <!-- Cozy Twig Arms & Mittens -->
  <path d="M18 56 L5 45 M10 49 L7 40" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="5" cy="45" r="4.5" fill="#ef233c"/>
  <path d="M68 56 L81 45 M76 49 L79 40" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="81" cy="45" r="4.5" fill="#ef233c"/>
  <!-- Bottom & Middle spheres -->
  <circle cx="43" cy="78" r="22" fill="url(#snowBall)" stroke="#bae6fd" stroke-width="1.5"/>
  <circle cx="43" cy="52" r="16" fill="url(#snowBall)" stroke="#bae6fd" stroke-width="1.5"/>
  <!-- Coal Buttons -->
  <circle cx="43" cy="50" r="2.5" fill="#0f172a"/>
  <circle cx="43" cy="58" r="2.5" fill="#0f172a"/>
  <circle cx="43" cy="73" r="2.8" fill="#0f172a"/>
  <!-- Striped Knit Scarf -->
  <rect x="27" y="37" width="32" height="8" rx="4" fill="#ef233c"/>
  <rect x="33" y="37" width="5" height="8" fill="#ffd166"/>
  <rect x="47" y="37" width="5" height="8" fill="#ffd166"/>
  <path d="M49 41 L56 60 L47 62 L42 43 Z" fill="#d90429"/>
  <!-- Head -->
  <circle cx="43" cy="29" r="13" fill="url(#snowBall)" stroke="#bae6fd" stroke-width="1.5"/>
  <circle cx="36" cy="31" r="2.5" fill="#fb7185" opacity="0.55"/>
  <circle cx="38" cy="25" r="2.2" fill="#0f172a"/>
  <circle cx="46" cy="25" r="2.2" fill="#0f172a"/>
  <polygon points="42,27 57,30 42,33" fill="#f97316"/>
  <!-- Top Hat with Holly -->
  <rect x="26" y="15" width="34" height="4.5" rx="2" fill="#0f172a"/>
  <rect x="31" y="3" width="24" height="13" rx="2.5" fill="#1e293b"/>
  <rect x="31" y="12" width="24" height="3.5" fill="#ef233c"/>
  <circle cx="52" cy="12" r="2.5" fill="#10b981"/>
`);

writeSvg('obs-rock.svg', 88, 66, `
  <defs>
    <linearGradient id="rockG" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <ellipse cx="44" cy="60" rx="36" ry="5.5" fill="rgba(7,19,36,0.26)"/>
  <polygon points="10,58 18,24 40,12 65,19 79,58" fill="url(#rockG)" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="40,12 52,36 35,58 10,58 18,24" fill="rgba(255,255,255,0.1)"/>
  <path d="M16 27 Q28 10 42 12 Q58 12 68 25 Q56 32 48 25 Q37 35 28 26 Q20 33 16 27 Z" fill="#ffffff"/>
  <path d="M24 27 L27 37 L30 27 M50 26 L53 38 L56 26" fill="#bae6fd"/>
`);

writeSvg('obs-tree.svg', 92, 124, `
  <defs>
    <linearGradient id="pineG" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="55%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
  </defs>
  <ellipse cx="46" cy="118" rx="30" ry="5.5" fill="rgba(7,19,36,0.26)"/>
  <rect x="38" y="96" width="16" height="22" rx="2.5" fill="#78350f"/>
  <polygon points="46,50 8,101 84,101" fill="url(#pineG)" stroke="#064e3b" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="46,27 14,72 78,72" fill="url(#pineG)" stroke="#064e3b" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="46,10 22,44 70,44" fill="#34d399" stroke="#047857" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- Sculpted Snow Caps -->
  <path d="M46 10 L34 27 Q40 31 46 27 Q52 31 58 27 Z" fill="#ffffff"/>
  <path d="M24 57 Q35 65 46 58 Q57 65 68 57 L61 49 L31 49 Z" fill="#f8fafc" opacity="0.92"/>
  <!-- Glowing Ornaments & Garland -->
  <path d="M22 80 Q46 92 70 80" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="4 4"/>
  <circle cx="34" cy="56" r="4" fill="#ff4757"/>
  <circle cx="57" cy="60" r="4" fill="#fde047"/>
  <circle cx="26" cy="86" r="4.5" fill="#38bdf8"/>
  <circle cx="47" cy="82" r="4.5" fill="#fde047"/>
  <circle cx="65" cy="88" r="4.5" fill="#ff4757"/>
  <polygon points="46,1 48.5,7 55,7.5 50,11.5 51.5,17.5 46,14.2 40.5,17.5 42,11.5 37,7.5 43.5,7" fill="#fde047"/>
`);

writeSvg('obs-ice-barrier.svg', 72, 96, `
  <defs>
    <linearGradient id="iceG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f0f9ff"/>
      <stop offset="45%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
  </defs>
  <ellipse cx="36" cy="91" rx="28" ry="5" fill="rgba(7,19,36,0.24)"/>
  <polygon points="10,88 18,22 31,88" fill="url(#iceG)" stroke="#bae6fd" stroke-width="1.5"/>
  <polygon points="24,88 37,6 52,88" fill="url(#iceG)" stroke="#ffffff" stroke-width="2"/>
  <polygon points="43,88 57,28 66,88" fill="url(#iceG)" stroke="#bae6fd" stroke-width="1.5"/>
  <polygon points="37,6 37,88 52,88" fill="rgba(255,255,255,0.26)"/>
  <ellipse cx="37" cy="88" rx="28" ry="5.5" fill="#ffffff"/>
`);

writeSvg('obs-icicle-high.svg', 98, 88, `
  <defs>
    <linearGradient id="icicleG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f0f9ff"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="90" height="16" rx="6" fill="#334155" stroke="#0f172a" stroke-width="2"/>
  <path d="M6 6 Q24 2 49 6 Q74 2 92 6 L92 12 Q72 15 49 11 Q26 15 6 12 Z" fill="#ffffff"/>
  <polygon points="12,18 24,18 18,75" fill="url(#icicleG)" stroke="#e0f2fe" stroke-width="1"/>
  <polygon points="28,18 42,18 35,64" fill="url(#icicleG)" stroke="#e0f2fe" stroke-width="1"/>
  <polygon points="45,18 61,18 53,84" fill="url(#icicleG)" stroke="#ffffff" stroke-width="1.3"/>
  <polygon points="63,18 77,18 70,68" fill="url(#icicleG)" stroke="#e0f2fe" stroke-width="1"/>
  <polygon points="79,18 89,18 84,54" fill="url(#icicleG)" stroke="#e0f2fe" stroke-width="1"/>
`);

// ============================================================================
// 4. POWER-UPS: Jewel Orbs with Glowing Halo
// ============================================================================
function createPowerupOrb(key, c1, c2, iconMarkup) {
  return `
  <defs>
    <radialGradient id="orb_${key}" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </radialGradient>
  </defs>
  <rect x="26" y="4" width="12" height="8" rx="2" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
  <circle cx="32" cy="4" r="3" fill="none" stroke="#fde047" stroke-width="2"/>
  <circle cx="32" cy="36" r="29" fill="${c1}" opacity="0.28"/>
  <circle cx="32" cy="36" r="22" fill="url(#orb_${key})" stroke="#ffffff" stroke-width="2.5"/>
  <ellipse cx="24" cy="26" rx="6" ry="3.5" transform="rotate(-30 24 26)" fill="rgba(255,255,255,0.65)"/>
  ${iconMarkup}
`;
}

writeSvg('powerup-magnet.svg', 64, 64, createPowerupOrb('mag', '#ff4757', '#9f1239', `
  <path d="M23 27 V38 A9 9 0 0 0 41 38 V27" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="butt"/>
  <rect x="20.5" y="25" width="5" height="5" fill="#e2e8f0"/>
  <rect x="38.5" y="25" width="5" height="5" fill="#e2e8f0"/>
`));

writeSvg('powerup-shield.svg', 64, 64, createPowerupOrb('shd', '#38bdf8', '#0369a1', `
  <path d="M32 22 L44 27 V36 C44 43 38 48 32 51 C26 48 20 43 20 36 V27 Z" fill="rgba(255,255,255,0.3)" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M27 36 L31 40 L38 31" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
`));

writeSvg('powerup-speed.svg', 64, 64, createPowerupOrb('spd', '#fbbf24', '#b45309', `
  <polygon points="35,21 23,37 31,37 28,50 41,33 33,33" fill="#ffffff" stroke="#78350f" stroke-width="1.2" stroke-linejoin="round"/>
`));

writeSvg('powerup-multiplier.svg', 64, 64, createPowerupOrb('mul', '#10b981', '#065f46', `
  <text x="32" y="43" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="21" fill="#ffffff" stroke="#064e3b" stroke-width="1">2x</text>
`));

// ============================================================================
// 5. RICHER PARALLAX MOUNTAINS & COZY CHRISTMAS VILLAGE
// ============================================================================
writeSvg('bg-mountains.svg', 640, 260, `
  <defs>
    <linearGradient id="mtnG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#1e3a5f"/>
    </linearGradient>
    <linearGradient id="mtnG2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#172b4d"/>
    </linearGradient>
  </defs>
  <polygon points="0,260 95,85 200,260" fill="url(#mtnG)"/>
  <polygon points="150,260 280,45 415,260" fill="url(#mtnG2)"/>
  <polygon points="350,260 475,95 595,260" fill="url(#mtnG)"/>
  <polygon points="500,260 600,115 640,185 640,260" fill="url(#mtnG2)"/>
  <!-- Moonlit Snow Caps -->
  <polygon points="95,85 62,145 84,138 98,152 115,136 130,147" fill="#f1f5f9"/>
  <polygon points="280,45 232,128 260,118 282,135 305,116 328,128" fill="#ffffff"/>
  <polygon points="475,95 436,158 462,148 480,164 498,148 516,158" fill="#f1f5f9"/>
`);

writeSvg('bg-forest.svg', 640, 190, `
  <defs>
    <linearGradient id="silTree" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b4332"/>
      <stop offset="100%" stop-color="#0b241d"/>
    </linearGradient>
  </defs>
  <g fill="url(#silTree)">
    <polygon points="25,190 52,85 79,190"/>
    <polygon points="64,190 96,62 128,190"/>
    <polygon points="116,190 144,98 172,190"/>
    <polygon points="196,190 232,56 268,190"/>
    <polygon points="254,190 284,92 314,190"/>
    <polygon points="322,190 358,52 394,190"/>
    <polygon points="402,190 428,96 454,190"/>
    <polygon points="462,190 502,64 542,190"/>
    <polygon points="536,190 568,88 600,190"/>
    <polygon points="590,190 622,72 654,190"/>
  </g>
  <!-- Cozy Snow-Roofed Cottages with Warm Amber Windows & Chimney Smoke -->
  <rect x="148" y="144" width="48" height="46" fill="#273549"/>
  <rect x="180" y="122" width="8" height="18" fill="#475569"/>
  <circle cx="185" cy="113" r="4" fill="#cbd5e1" opacity="0.5"/>
  <circle cx="190" cy="104" r="5.5" fill="#e2e8f0" opacity="0.35"/>
  <polygon points="140,146 172,120 204,146" fill="#f8fafc"/>
  <rect x="156" y="156" width="11" height="12" rx="1.5" fill="#fde047"/>
  <rect x="176" y="156" width="11" height="12" rx="1.5" fill="#fbbf24"/>

  <rect x="424" y="150" width="42" height="40" fill="#273549"/>
  <polygon points="418,152 445,129 472,152" fill="#f8fafc"/>
  <rect x="438" y="160" width="14" height="13" rx="1.5" fill="#fde047"/>
`);

writeSvg('ui-heart.svg', 36, 36, `
  <path d="M18 31 C18 31 4 22 4 12 C4 7 8 4 12.5 4 C15.2 4 17 5.5 18 7.5 C19 5.5 20.8 4 23.5 4 C28 4 32 7 32 12 C32 22 18 31 18 31 Z" fill="#ff4757" stroke="#ffffff" stroke-width="2"/>
  <circle cx="11" cy="10.5" r="2.4" fill="rgba(255,255,255,0.65)"/>
`);

writeSvg('ui-heart-empty.svg', 36, 36, `
  <path d="M18 31 C18 31 4 22 4 12 C4 7 8 4 12.5 4 C15.2 4 17 5.5 18 7.5 C19 5.5 20.8 4 23.5 4 C28 4 32 7 32 12 C32 22 18 31 18 31 Z" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
`);

writeSvg('ui-snowflake.svg', 32, 32, `
  <g stroke="#ffffff" stroke-width="2.4" stroke-linecap="round">
    <line x1="16" y1="3" x2="16" y2="29"/>
    <line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/>
    <line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/>
    <polyline points="12,7 16,11 20,7" fill="none"/>
    <polyline points="12,25 16,21 20,25" fill="none"/>
  </g>
`);

// ============================================================================
// 6. SYNTHESIZED WAV AUDIO GENERATOR (Unchanged crisp festive audio)
// ============================================================================
const SAMPLE_RATE = 22050;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(AUDIO_DIR, filename), buffer);
}

function synth(durationSec, fn) {
  const len = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SAMPLE_RATE, i, len);
  }
  return out;
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

writeWav('sfx-jump.wav', synth(0.24, (t) => {
  const env = Math.exp(-t * 14);
  const freq = 260 + t * 1450;
  const tone = Math.sin(2 * Math.PI * freq * t) * 0.45;
  const bell = Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t * 22) * 0.25;
  return (tone + bell) * env * 0.7;
}));

writeWav('sfx-gift.wav', synth(0.32, (t) => {
  const notes = [
    { f: 783.99, s: 0.0 },
    { f: 987.77, s: 0.045 },
    { f: 1174.66, s: 0.09 },
    { f: 1567.98, s: 0.14 }
  ];
  let sum = 0;
  for (const n of notes) {
    if (t >= n.s) {
      const dt = t - n.s;
      const e = Math.exp(-dt * 14);
      sum += (Math.sin(2 * Math.PI * n.f * dt) + 0.3 * Math.sin(2 * Math.PI * n.f * 2 * dt)) * e;
    }
  }
  return sum * 0.25;
}));

writeWav('sfx-coin.wav', synth(0.18, (t) => {
  const env = Math.exp(-t * 20);
  const f1 = t < 0.05 ? 1046.5 : 1567.98;
  return (Math.sin(2 * Math.PI * f1 * t) + 0.25 * Math.sin(2 * Math.PI * f1 * 2 * t)) * env * 0.45;
}));

writeWav('sfx-powerup.wav', synth(0.5, (t) => {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  let sum = 0;
  notes.forEach((f, idx) => {
    const start = idx * 0.07;
    if (t >= start) {
      const dt = t - start;
      const e = Math.exp(-dt * 10);
      sum += (Math.sin(2 * Math.PI * f * dt) * 0.7 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.3) * e;
    }
  });
  return sum * 0.26;
}));

writeWav('sfx-time.wav', synth(0.42, (t) => {
  const e1 = Math.exp(-t * 10);
  const s1 = Math.sin(2 * Math.PI * 1174.66 * t) * e1;
  const s2 = t > 0.1 ? Math.sin(2 * Math.PI * 1760.0 * (t - 0.1)) * Math.exp(-(t - 0.1) * 10) : 0;
  return (s1 + s2) * 0.35;
}));

writeWav('sfx-hit.wav', synth(0.32, (t) => {
  const env = Math.exp(-t * 14);
  const freq = 150 * Math.exp(-t * 6) + 45;
  const noise = (Math.sin(t * 9876.5) * Math.cos(t * 4321.1)) * 0.4 * Math.exp(-t * 24);
  return (Math.sin(2 * Math.PI * freq * t) * 0.75 + noise) * env * 0.8;
}));

writeWav('sfx-shield-break.wav', synth(0.38, (t) => {
  const freqs = [1800, 2450, 3120, 4100];
  let sum = 0;
  freqs.forEach((f, idx) => {
    const dt = Math.max(0, t - idx * 0.025);
    if (t >= idx * 0.025) {
      sum += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 18);
    }
  });
  return sum * 0.22;
}));

writeWav('sfx-click.wav', synth(0.09, (t) => {
  const env = Math.exp(-t * 45);
  return Math.sin(2 * Math.PI * 880 * t) * env * 0.4;
}));

writeWav('sfx-gameover.wav', synth(0.95, (t) => {
  const notes = [
    { f: 659.25, s: 0.0 },
    { f: 587.33, s: 0.18 },
    { f: 523.25, s: 0.36 },
    { f: 392.0, s: 0.56 }
  ];
  let sum = 0;
  for (const n of notes) {
    if (t >= n.s) {
      const dt = t - n.s;
      const e = Math.exp(-dt * 5.5);
      sum += (Math.sin(2 * Math.PI * n.f * dt) + 0.35 * Math.sin(2 * Math.PI * n.f * 0.5 * dt)) * e;
    }
  }
  return sum * 0.28;
}));

(() => {
  const bpm = 128;
  const beat = 60 / bpm;
  const eighth = beat / 2;
  const totalEighths = 64;
  const duration = totalEighths * eighth;
  const len = Math.floor(SAMPLE_RATE * duration);
  const buf = new Float32Array(len);

  const melody = [
    76, 76, 76, null, 76, 76, 76, null,
    76, 79, 72, 74, 76, null, null, null,
    77, 77, 77, 77, 77, 76, 76, 76,
    76, 74, 74, 76, 74, null, 79, null,
    76, 76, 76, null, 76, 76, 76, null,
    76, 79, 72, 74, 76, null, null, null,
    77, 77, 77, 77, 77, 76, 76, 76,
    79, 79, 77, 74, 72, null, null, null
  ];

  const bass = [
    48, 43, 48, 43,
    48, 43, 48, 43,
    53, 48, 48, 43,
    50, 43, 43, 47,
    48, 43, 48, 43,
    48, 43, 48, 43,
    53, 48, 48, 43,
    43, 47, 48, 48
  ];

  function addNote(startTime, dur, freq, amp, type) {
    const startIdx = Math.floor(startTime * SAMPLE_RATE);
    const noteLen = Math.floor(dur * SAMPLE_RATE);
    for (let i = 0; i < noteLen; i++) {
      const idx = (startIdx + i) % len;
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.012);
      const decay = Math.exp(-t * (type === 'bell' ? 5.5 : 4.0));
      let sample = 0;
      if (type === 'bell') {
        sample =
          Math.sin(2 * Math.PI * freq * t) * 0.72 +
          Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 +
          Math.sin(2 * Math.PI * freq * 3 * t) * 0.08;
      } else {
        sample =
          Math.sin(2 * Math.PI * freq * t) * 0.8 +
          Math.sin(2 * Math.PI * freq * 2 * t) * 0.2;
      }
      buf[idx] += sample * attack * decay * amp;
    }
  }

  for (let step = 0; step < totalEighths; step++) {
    const t = step * eighth;
    const m = melody[step];
    if (m !== null) {
      addNote(t, eighth * 1.45, midiToFreq(m), 0.22, 'bell');
      if (step % 4 === 0) {
        addNote(t, eighth * 1.8, midiToFreq(m - 4), 0.08, 'bell');
      }
    }
    if (step % 2 === 0) {
      const b = bass[step / 2];
      addNote(t, beat * 0.9, midiToFreq(b), 0.16, 'bass');
    }
    const shakerStart = Math.floor(t * SAMPLE_RATE);
    const shakerDur = Math.floor(0.055 * SAMPLE_RATE);
    const ampShaker = step % 2 === 1 ? 0.055 : 0.03;
    for (let i = 0; i < shakerDur; i++) {
      const idx = (shakerStart + i) % len;
      const dt = i / SAMPLE_RATE;
      const jingle =
        Math.sin(2 * Math.PI * 5200 * dt) * 0.5 +
        Math.sin(2 * Math.PI * 6900 * dt) * 0.5;
      buf[idx] += jingle * Math.exp(-dt * 65) * ampShaker;
    }
  }

  const fadeSamples = Math.floor(0.005 * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    let s = Math.tanh(buf[i] * 1.2) * 0.72;
    if (i < fadeSamples) s *= i / fadeSamples;
    if (i >= len - fadeSamples) s *= (len - 1 - i) / fadeSamples;
    buf[i] = s;
  }

  writeWav('bgm-christmas.wav', buf);
})();

console.log('Generated upgraded SVG character/color assets and WAV audio successfully.');
