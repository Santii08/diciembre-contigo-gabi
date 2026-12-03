import type { MosaicIllustration } from '../../data/calendarDays'

interface MosaicArtworkProps {
  illustration: MosaicIllustration
}

export function MosaicArtwork({ illustration }: MosaicArtworkProps) {
  switch (illustration) {
    case 'christmas-eve-scene':
      return (
        <svg viewBox="0 0 200 150" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Moon & stars */}
          <path d="M162 24 A 14 14 0 1 0 178 40 A 11 11 0 1 1 162 24 Z" fill="#EED5A8" />
          <circle cx="34" cy="26" r="2" fill="#D9B77E" />
          <circle cx="52" cy="18" r="1.5" fill="#FFF8F0" />
          <circle cx="136" cy="22" r="2" fill="#D9B77E" />
          {/* Snow ground */}
          <ellipse cx="100" cy="138" rx="90" ry="14" fill="#FFF8F0" fillOpacity="0.22" />
          {/* Pine tree */}
          <rect x="78" y="114" width="12" height="18" rx="2" fill="#7C523E" />
          <path d="M84 36 L44 86 L124 86 Z" fill="#3C6352" stroke="#1F382D" strokeWidth="1.4" />
          <path d="M84 62 L36 116 L132 116 Z" fill="#325546" stroke="#1F382D" strokeWidth="1.4" />
          <path d="M84 20 L87 28 L95 29 L89 34 L91 42 L84 38 L77 42 L79 34 L73 29 L81 28 Z" fill="#EED5A8" />
          <path d="M56 78 Q84 90 112 78" stroke="#D9B77E" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M46 108 Q84 122 122 108" stroke="#D9B77E" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="72" cy="72" r="3.2" fill="#EFCFD4" />
          <circle cx="96" cy="80" r="3.2" fill="#FFF4D6" />
          <circle cx="64" cy="102" r="3.4" fill="#B4374C" />
          <circle cx="102" cy="100" r="3.4" fill="#D9B77E" />
          {/* Cozy mini gifts under tree */}
          <rect x="128" y="106" width="28" height="24" rx="3" fill="#EFCFD4" stroke="#792D47" strokeWidth="1.3" />
          <rect x="139" y="106" width="6" height="24" fill="#792D47" />
          <rect x="128" y="115" width="28" height="5" fill="#792D47" />
          <rect x="34" y="112" width="22" height="18" rx="2.5" fill="#D9B77E" stroke="#792D47" strokeWidth="1.2" />
          <rect x="43" y="112" width="4" height="18" fill="#792D47" />
        </svg>
      )

    case 'welcome-letter':
      return (
        <svg viewBox="0 0 160 150" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Soft golden halo */}
          <circle cx="80" cy="76" r="52" fill="#D9B77E" fillOpacity="0.16" />
          {/* Holly sprigs behind */}
          <path d="M36 48 C48 40, 58 42, 64 52 C52 58, 42 56, 36 48 Z" fill="#456556" />
          <path d="M124 48 C112 40, 102 42, 96 52 C108 58, 118 56, 124 48 Z" fill="#456556" />
          {/* Cream Envelope */}
          <rect x="26" y="44" width="108" height="70" rx="8" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2.2" />
          <path d="M28 111 L80 74 L132 111" fill="#F8E2E6" stroke="#D9B77E" strokeWidth="1.4" />
          <path d="M28 47 L80 86 L132 47 Z" fill="#F7E4E7" stroke="#D9B77E" strokeWidth="1.8" />
          {/* Wax Seal */}
          <circle cx="80" cy="84" r="15" fill="#B4374C" stroke="#D9B77E" strokeWidth="1.8" />
          <path
            d="M80 91 C80 91 72 86 72 80.5 C72 77.6 74.2 75.8 76.6 75.8 C78.1 75.8 79.3 76.6 80 77.6 C80.7 76.6 81.9 75.8 83.4 75.8 C85.8 75.8 88 77.6 88 80.5 C88 86 80 91 80 91 Z"
            fill="#FFF8F0"
          />
          {/* Sparkle stars */}
          <path d="M40 28 L42 33 L47 35 L42 37 L40 42 L38 37 L33 35 L38 33 Z" fill="#EED5A8" />
          <path d="M122 26 L123.5 30 L128 31.5 L123.5 33 L122 37 L120.5 33 L116 31.5 L120.5 30 Z" fill="#EED5A8" />
        </svg>
      )

    case 'gift-bow':
      return (
        <svg viewBox="0 0 150 150" className="h-full w-full" fill="none" aria-hidden="true">
          <ellipse cx="75" cy="126" rx="44" ry="8" fill="#3A1D27" fillOpacity="0.24" />
          {/* Box */}
          <rect x="36" y="58" width="78" height="64" rx="5" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2" />
          <rect x="31" y="46" width="88" height="16" rx="4" fill="#F8E2E6" stroke="#D9B77E" strokeWidth="2" />
          {/* Gold & Rose Ribbons */}
          <rect x="68" y="46" width="14" height="76" fill="#D9B77E" />
          <rect x="36" y="84" width="78" height="11" fill="#D9B77E" />
          <path d="M74 46 C58 24, 38 32, 46 45 C52 52, 66 48, 74 46 Z" fill="#EFCFD4" stroke="#D9B77E" strokeWidth="1.6" />
          <path d="M76 46 C92 24, 112 32, 104 45 C98 52, 84 48, 76 46 Z" fill="#EFCFD4" stroke="#D9B77E" strokeWidth="1.6" />
          <circle cx="75" cy="46" r="6" fill="#B4374C" stroke="#D9B77E" strokeWidth="1.5" />
          <circle cx="34" cy="34" r="2.5" fill="#EED5A8" />
          <circle cx="118" cy="38" r="2" fill="#EED5A8" />
        </svg>
      )

    case 'hearts':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <path
            d="M48 86 C48 86 18 65 18 42 C18 30 27 22 38 22 C44 22 47 25 48 28 C49 25 52 22 58 22 C69 22 78 30 78 42 C78 65 48 86 48 86 Z"
            fill="#792D47"
            stroke="#D9B77E"
            strokeWidth="2"
          />
          <path
            d="M78 96 C78 96 56 80 56 63 C56 54 63 48 71 48 C75 48 77.5 50 78 52.5 C78.5 50 81 48 85 48 C93 48 100 54 100 63 C100 80 78 96 78 96 Z"
            fill="#B4374C"
            stroke="#FFF8F0"
            strokeWidth="2"
          />
          <circle cx="92" cy="28" r="2.5" fill="#D9B77E" />
          <circle cx="24" cy="86" r="2" fill="#D9B77E" />
        </svg>
      )

    case 'wax-envelope':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <g transform="rotate(-6 60 60)">
            <rect x="20" y="34" width="80" height="54" rx="7" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2" />
            <path d="M22 36 L60 66 L98 36" stroke="#EFCFD4" strokeWidth="2" />
            <circle cx="60" cy="64" r="11" fill="#D9B77E" stroke="#792D47" strokeWidth="1.5" />
            <path d="M60 69 C60 69 54 65 54 61 C54 59 56 58 58 58 C59 58 59.7 58.6 60 59.3 C60.3 58.6 61 58 62 58 C64 58 66 59 66 61 C66 65 60 69 60 69 Z" fill="#792D47" />
          </g>
        </svg>
      )

    case 'hot-cocoa':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Steam */}
          <path d="M68 24 C62 16, 74 10, 68 4" stroke="#EFCFD4" strokeWidth="2" strokeLinecap="round" />
          <path d="M88 22 C82 14, 94 8, 88 2" stroke="#EED5A8" strokeWidth="2" strokeLinecap="round" />
          {/* Saucer */}
          <ellipse cx="82" cy="100" rx="46" ry="7" fill="#FFF8F0" fillOpacity="0.28" />
          {/* Mug handle */}
          <path d="M114 48 C132 48, 134 78, 112 78" stroke="#FFF8F0" strokeWidth="7" strokeLinecap="round" />
          {/* Mug body */}
          <path d="M48 40 H114 V76 C114 91, 98 98, 81 98 C64 98, 48 91, 48 76 Z" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2" />
          {/* Cocoa top & marshmallows */}
          <ellipse cx="81" cy="40" rx="33" ry="8" fill="#5B2D24" />
          <rect x="64" y="31" width="11" height="9" rx="3" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="1" />
          <rect x="79" y="33" width="11" height="9" rx="3" fill="#F8E2E6" stroke="#EFCFD4" strokeWidth="1" />
          <rect x="92" y="29" width="10" height="9" rx="3" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="1" />
          {/* Heart motif on mug */}
          <path d="M81 79 C81 79 69 71 69 63 C69 59 72 56 75.5 56 C78 56 79.8 57.5 81 59.4 C82.2 57.5 84 56 86.5 56 C90 56 93 59 93 63 C93 71 81 79 81 79 Z" fill="#B4374C" />
        </svg>
      )

    case 'wreath':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          <circle cx="85" cy="58" r="38" stroke="#2C4A3E" strokeWidth="18" />
          <circle cx="85" cy="58" r="38" stroke="#456556" strokeWidth="10" strokeDasharray="7 5" />
          {/* Berries */}
          {[
            [52, 42],
            [118, 44],
            [48, 72],
            [122, 70],
            [70, 94],
            [102, 94],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill={i % 2 === 0 ? '#B4374C' : '#D9B77E'} />
          ))}
          {/* Top Wine Bow */}
          <path d="M85 24 C70 10, 56 18, 64 28 C70 33, 80 28, 85 24 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
          <path d="M85 24 C100 10, 114 18, 106 28 C100 33, 90 28, 85 24 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
          <path d="M81 26 L73 42 M89 26 L97 42" stroke="#792D47" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="85" cy="24" r="4.5" fill="#B4374C" />
        </svg>
      )

    case 'bauble':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <line x1="60" y1="6" x2="60" y2="26" stroke="#792D47" strokeWidth="2" />
          <rect x="51" y="24" width="18" height="9" rx="2" fill="#792D47" stroke="#FFF8F0" strokeWidth="1" />
          <circle cx="60" cy="68" r="34" fill="#B4374C" stroke="#FFF8F0" strokeWidth="2" />
          <path d="M31 60 Q60 76 89 60" stroke="#EED5A8" strokeWidth="2.5" fill="none" />
          <path d="M31 76 Q60 92 89 76" stroke="#FFF8F0" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
          <path d="M46 46 A 22 22 0 0 1 60 39" stroke="#FFF8F0" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'tulip-bouquet':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Stems */}
          <path d="M85 98 L62 46 M85 98 L85 38 M85 98 L108 46" stroke="#456556" strokeWidth="3" strokeLinecap="round" />
          {/* Paper wrap */}
          <path d="M62 66 L108 66 L94 106 L76 106 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="1.5" />
          {/* Ribbon */}
          <path d="M74 84 H96" stroke="#792D47" strokeWidth="4" strokeLinecap="round" />
          {/* Three tulip blooms */}
          <path d="M62 48 C50 48, 46 34, 52 24 C56 28, 60 32, 62 34 C64 32, 68 28, 72 24 C78 34, 74 48, 62 48 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="1.4" />
          <path d="M85 42 C72 42, 68 26, 74 14 C78 19, 82 23, 85 26 C88 23, 92 19, 96 14 C102 26, 98 42, 85 42 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.3" />
          <path d="M108 48 C96 48, 92 34, 98 24 C102 28, 106 32, 108 34 C110 32, 114 28, 118 24 C124 34, 120 48, 108 48 Z" fill="#D9B77E" stroke="#792D47" strokeWidth="1.4" />
        </svg>
      )

    case 'candy-canes':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          <g transform="rotate(-18 85 60)">
            <path d="M72 96 V38 C72 24, 92 24, 92 38" stroke="#FFF8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M72 96 V38 C72 24, 92 24, 92 38" stroke="#B4374C" strokeWidth="11" strokeDasharray="8 8" strokeLinecap="round" />
          </g>
          <g transform="rotate(18 85 60)">
            <path d="M98 96 V38 C98 24, 78 24, 78 38" stroke="#FFF8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M98 96 V38 C98 24, 78 24, 78 38" stroke="#792D47" strokeWidth="11" strokeDasharray="8 8" strokeLinecap="round" />
          </g>
          {/* Center bow */}
          <path d="M85 66 C73 56, 65 64, 71 72 C76 76, 81 71, 85 66 Z" fill="#792D47" />
          <path d="M85 66 C97 56, 105 64, 99 72 C94 76, 89 71, 85 66 Z" fill="#792D47" />
          <circle cx="85" cy="66" r="4.5" fill="#D9B77E" />
        </svg>
      )

    case 'gingerbread-house':
      return (
        <svg viewBox="0 0 160 150" className="h-full w-full" fill="none" aria-hidden="true">
          <ellipse cx="80" cy="130" rx="54" ry="8" fill="#EFCFD4" fillOpacity="0.45" />
          {/* Chimney */}
          <rect x="102" y="34" width="16" height="26" rx="2" fill="#B4374C" stroke="#FFF8F0" strokeWidth="1.5" />
          {/* House base */}
          <rect x="34" y="68" width="92" height="58" rx="4" fill="#A66B4C" stroke="#78462E" strokeWidth="1.8" />
          {/* Roof */}
          <path d="M22 72 L80 26 L138 72 Z" fill="#792D47" stroke="#FFF8F0" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Snow icing trim */}
          <path d="M34 74 Q45 82 56 74 Q68 82 80 74 Q92 82 104 74 Q115 82 126 74" stroke="#FFF8F0" strokeWidth="3" strokeLinecap="round" />
          {/* Door & warm lit windows */}
          <path d="M70 126 V98 C70 90, 90 90, 90 98 V126 Z" fill="#792D47" stroke="#FFF8F0" strokeWidth="2" />
          <circle cx="84" cy="110" r="2" fill="#D9B77E" />
          <rect x="44" y="88" width="16" height="16" rx="3" fill="#FFF3C9" stroke="#FFF8F0" strokeWidth="2" />
          <rect x="100" y="88" width="16" height="16" rx="3" fill="#FFF3C9" stroke="#FFF8F0" strokeWidth="2" />
          <circle cx="80" cy="50" r="5" fill="#EFCFD4" />
        </svg>
      )

    case 'stacked-gifts':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Bottom box */}
          <rect x="24" y="72" width="72" height="32" rx="4" fill="#792D47" stroke="#FFF8F0" strokeWidth="1.6" />
          <rect x="55" y="72" width="10" height="32" fill="#EFCFD4" />
          {/* Middle box */}
          <rect x="34" y="46" width="52" height="26" rx="4" fill="#FFF8F0" stroke="#792D47" strokeWidth="1.6" />
          <rect x="56" y="46" width="8" height="26" fill="#B4374C" />
          {/* Top mini box */}
          <rect x="44" y="24" width="32" height="22" rx="3.5" fill="#EFCFD4" stroke="#792D47" strokeWidth="1.5" />
          <rect x="57" y="24" width="6" height="22" fill="#792D47" />
          <circle cx="60" cy="21" r="4" fill="#792D47" />
        </svg>
      )

    case 'reindeer':
      return (
        <svg viewBox="0 0 160 150" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Antlers */}
          <path d="M58 46 C48 30, 36 26, 34 16 M46 34 L36 38 M52 40 L48 24" stroke="#6B4230" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M102 46 C112 30, 124 26, 126 16 M114 34 L124 38 M108 40 L112 24" stroke="#6B4230" strokeWidth="3.2" strokeLinecap="round" />
          {/* Ears */}
          <ellipse cx="46" cy="54" rx="10" ry="6" transform="rotate(-20 46 54)" fill="#9E6B52" />
          <ellipse cx="114" cy="54" rx="10" ry="6" transform="rotate(20 114 54)" fill="#9E6B52" />
          {/* Body & Scarf */}
          <path d="M54 98 C54 84, 106 84, 106 98 L110 132 H50 Z" fill="#8E5A46" />
          <rect x="52" y="88" width="56" height="14" rx="6" fill="#792D47" stroke="#FFF8F0" strokeWidth="1.2" />
          <path d="M90 96 L98 120" stroke="#792D47" strokeWidth="9" strokeLinecap="round" />
          {/* Head */}
          <ellipse cx="80" cy="68" rx="28" ry="26" fill="#9E6B52" />
          <ellipse cx="80" cy="78" rx="18" ry="13" fill="#E6C2A8" />
          {/* Eyes & Red Nose */}
          <circle cx="68" cy="62" r="3" fill="#3A1D27" />
          <circle cx="92" cy="62" r="3" fill="#3A1D27" />
          <circle cx="80" cy="74" r="5.5" fill="#B4374C" />
          <circle cx="78" cy="72" r="1.5" fill="#FFF8F0" />
        </svg>
      )

    case 'penguin':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          <ellipse cx="85" cy="102" rx="38" ry="6" fill="#EFCFD4" fillOpacity="0.6" />
          {/* Body */}
          <ellipse cx="85" cy="64" rx="30" ry="36" fill="#32414E" />
          <ellipse cx="85" cy="70" rx="20" ry="26" fill="#FFF8F0" />
          {/* Scarf */}
          <rect x="60" y="50" width="50" height="10" rx="5" fill="#EFCFD4" stroke="#792D47" strokeWidth="1.2" />
          <path d="M96 58 L104 76" stroke="#EFCFD4" strokeWidth="7" strokeLinecap="round" />
          {/* Eyes & Beak */}
          <circle cx="75" cy="39" r="2.8" fill="#FFF8F0" />
          <circle cx="95" cy="39" r="2.8" fill="#FFF8F0" />
          <path d="M80 43 L90 43 L85 50 Z" fill="#D99448" />
          {/* Feet */}
          <ellipse cx="72" cy="99" rx="8" ry="4" fill="#D99448" />
          <ellipse cx="98" cy="99" rx="8" ry="4" fill="#D99448" />
        </svg>
      )

    case 'three-tulips':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <path d="M40 98 L34 52 M60 98 L60 40 M80 98 L86 52" stroke="#456556" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M34 54 C24 54, 21 42, 27 34 C30 37, 32 40, 34 42 C36 40, 38 37, 41 34 C47 42, 44 54, 34 54 Z" fill="#FFF8F0" stroke="#792D47" strokeWidth="1.3" />
          <path d="M60 44 C48 44, 45 30, 51 20 C55 24, 58 28, 60 30 C62 28, 65 24, 69 20 C75 30, 72 44, 60 44 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
          <path d="M86 54 C76 54, 73 42, 79 34 C82 37, 84 40, 86 42 C88 40, 90 37, 93 34 C99 42, 96 54, 86 54 Z" fill="#B4374C" stroke="#FFF8F0" strokeWidth="1.2" />
        </svg>
      )

    case 'constellation':
      return (
        <svg viewBox="0 0 170 115" className="h-full w-full" fill="none" aria-hidden="true">
          <path
            d="M85 40 L114 26 L124 58 L85 94 L46 58 L56 26 Z"
            stroke="#D9B77E"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          {[
            [85, 40],
            [114, 26],
            [124, 58],
            [85, 94],
            [46, 58],
            [56, 26],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="6" fill="#EED5A8" fillOpacity="0.28" />
              <circle cx={x} cy={y} r="3" fill="#FFF8F0" />
            </g>
          ))}
        </svg>
      )

    case 'gingerbread-cookie':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <circle cx="60" cy="34" r="16" fill="#B5754A" stroke="#FFF8F0" strokeWidth="1.8" />
          <path d="M30 56 H90" stroke="#B5754A" strokeWidth="14" strokeLinecap="round" />
          <rect x="44" y="48" width="32" height="36" rx="10" fill="#B5754A" />
          <path d="M50 80 L44 102 M70 80 L76 102" stroke="#B5754A" strokeWidth="13" strokeLinecap="round" />
          {/* Icing eyes, smile & heart button */}
          <circle cx="54" cy="31" r="2" fill="#FFF8F0" />
          <circle cx="66" cy="31" r="2" fill="#FFF8F0" />
          <path d="M54 38 Q60 43 66 38" stroke="#FFF8F0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="60" cy="60" r="3" fill="#FFF8F0" />
          <circle cx="60" cy="72" r="3" fill="#EFCFD4" />
        </svg>
      )

    case 'mittens':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <path d="M40 34 C46 18, 74 18, 80 34" stroke="#792D47" strokeWidth="2.2" strokeDasharray="3 3" fill="none" />
          {/* Left mitten */}
          <g transform="rotate(-10 40 68)">
            <rect x="26" y="44" width="26" height="40" rx="13" fill="#792D47" stroke="#FFF8F0" strokeWidth="1.5" />
            <path d="M48 62 C56 60, 58 68, 50 72" fill="#792D47" />
            <rect x="25" y="76" width="28" height="10" rx="3" fill="#FFF8F0" />
          </g>
          {/* Right mitten */}
          <g transform="rotate(10 80 68)">
            <rect x="68" y="44" width="26" height="40" rx="13" fill="#B4374C" stroke="#FFF8F0" strokeWidth="1.5" />
            <path d="M72 62 C64 60, 62 68, 70 72" fill="#B4374C" />
            <rect x="67" y="76" width="28" height="10" rx="3" fill="#FFF8F0" />
          </g>
        </svg>
      )

    case 'snowman':
      return (
        <svg viewBox="0 0 120 220" className="h-full w-full" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="202" rx="42" ry="7" fill="#792D47" fillOpacity="0.14" />
          {/* Snowballs */}
          <circle cx="60" cy="164" r="34" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="2" />
          <circle cx="60" cy="112" r="26" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="2" />
          <circle cx="60" cy="70" r="20" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="2" />
          {/* Top Hat */}
          <rect x="44" y="30" width="32" height="22" rx="3" fill="#3A1D27" />
          <rect x="34" y="50" width="52" height="6" rx="3" fill="#3A1D27" />
          <rect x="44" y="46" width="32" height="5" fill="#B4374C" />
          {/* Scarf */}
          <rect x="42" y="85" width="36" height="9" rx="4.5" fill="#792D47" />
          <path d="M70 92 L78 118" stroke="#792D47" strokeWidth="8" strokeLinecap="round" />
          {/* Face & Buttons */}
          <circle cx="53" cy="66" r="2.2" fill="#3A1D27" />
          <circle cx="67" cy="66" r="2.2" fill="#3A1D27" />
          <path d="M60 70 L74 74 L60 76 Z" fill="#D98344" />
          <circle cx="60" cy="108" r="2.8" fill="#792D47" />
          <circle cx="60" cy="122" r="2.8" fill="#792D47" />
          <circle cx="60" cy="154" r="3" fill="#792D47" />
          {/* Twig arms */}
          <path d="M35 110 L16 96 M85 110 L104 96" stroke="#7C523E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case 'bells':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <g transform="rotate(-14 48 64)">
            <path d="M48 34 C36 34, 32 44, 32 58 L26 74 H70 L64 58 C64 44, 60 34, 48 34 Z" fill="#D9B77E" stroke="#FFF8F0" strokeWidth="1.5" />
            <circle cx="48" cy="77" r="4" fill="#AE874A" />
          </g>
          <g transform="rotate(14 72 64)">
            <path d="M72 34 C60 34, 56 44, 56 58 L50 74 H94 L88 58 C88 44, 84 34, 72 34 Z" fill="#EED5A8" stroke="#FFF8F0" strokeWidth="1.5" />
            <circle cx="72" cy="77" r="4" fill="#AE874A" />
          </g>
          <path d="M60 32 C49 22, 42 29, 48 35 C52 38, 56 35, 60 32 Z" fill="#B4374C" />
          <path d="M60 32 C71 22, 78 29, 72 35 C68 38, 64 35, 60 32 Z" fill="#B4374C" />
          <circle cx="60" cy="32" r="4" fill="#792D47" />
        </svg>
      )

    case 'santa-hat':
      return (
        <svg viewBox="0 0 120 165" className="h-full w-full" fill="none" aria-hidden="true">
          <path d="M24 114 C28 60, 58 34, 88 38 C98 40, 102 58, 92 66 C80 62, 76 80, 96 114 Z" fill="#B4374C" stroke="#792D47" strokeWidth="1.8" />
          <rect x="20" y="106" width="80" height="22" rx="11" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="2" />
          <circle cx="96" cy="54" r="11" fill="#FFF8F0" stroke="#EFCFD4" strokeWidth="2" />
          <circle cx="32" cy="38" r="2.5" fill="#D9B77E" />
          <circle cx="96" cy="24" r="2" fill="#D9B77E" />
        </svg>
      )

    case 'stocking':
      return (
        <svg viewBox="0 0 120 220" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Candy cane & sprig peeking out */}
          <path d="M46 56 V32 C46 22, 60 22, 60 32" stroke="#FFF8F0" strokeWidth="7" strokeLinecap="round" />
          <path d="M46 56 V32 C46 22, 60 22, 60 32" stroke="#792D47" strokeWidth="7" strokeDasharray="5 5" strokeLinecap="round" />
          {/* Stocking */}
          <path
            d="M38 56 H80 V132 C80 156, 56 176, 36 176 C22 176, 16 164, 22 150 C28 138, 38 132, 38 118 Z"
            fill="#792D47"
            stroke="#FFF8F0"
            strokeWidth="2"
          />
          {/* Heel & Toe */}
          <circle cx="76" cy="144" r="10" fill="#EFCFD4" />
          <circle cx="29" cy="162" r="11" fill="#EFCFD4" />
          {/* Fluffy Cuff */}
          <rect x="32" y="48" width="54" height="20" rx="8" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="1.8" />
        </svg>
      )

    case 'pine-tree':
      return (
        <svg viewBox="0 0 120 165" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="52" y="132" width="16" height="18" rx="2" fill="#6B4230" />
          <path d="M60 28 L34 68 L86 68 Z" fill="#2C4A3E" stroke="#1E352B" strokeWidth="1.4" />
          <path d="M60 52 L26 102 L94 102 Z" fill="#2C4A3E" stroke="#1E352B" strokeWidth="1.4" />
          <path d="M60 80 L20 134 L100 134 Z" fill="#2C4A3E" stroke="#1E352B" strokeWidth="1.4" />
          <path d="M60 12 L63 20 L71 21 L65 26 L67 34 L60 30 L53 34 L55 26 L49 21 L57 20 Z" fill="#EED5A8" />
          <circle cx="54" cy="60" r="3" fill="#FFF8F0" />
          <circle cx="68" cy="86" r="3.5" fill="#EFCFD4" />
          <circle cx="48" cy="96" r="3" fill="#D9B77E" />
          <circle cx="74" cy="118" r="3.5" fill="#FFF8F0" />
          <circle cx="44" cy="122" r="3.5" fill="#D9B77E" />
        </svg>
      )
  }
}
