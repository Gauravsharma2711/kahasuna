// Our own paper-cut drawings. All of them are decoration, so screen readers skip them.
type Size = { className?: string };
const INK = "#17231c";

/** The Kahasuna parrot: it repeats what it hears, and not always correctly. */
export function Parrot({ className }: Size) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      <path d="M38 88 L17 146 L31 141 L37 149 L62 104Z" fill="#17614a" />
      <path d="M33 102 L23 134 L33 128Z" fill="#a8d8f0" />
      <path d="M34 47C27 73 32 108 58 113C86 116 97 86 91 58C88 45 84 38 80 33L44 25Z" fill="#3aa868" />
      <path d="M29 62C22 88 34 112 53 116C63 97 62 72 46 56Z" fill="#17614a" />
      <path d="M36 76C36 90 42 101 50 107M44 70C45 83 49 92 55 98" stroke="#3aa868" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="62" cy="32" r="27" fill="#4fc07e" />
      <path d="M36 42C46 58 74 61 89 44C82 65 45 66 34 50Z" fill="#f5b8d8" />
      <path d="M40 47C52 58 74 58 86 48" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M83 18C102 17 109 34 97 51C93 44 86 41 82 40Z" fill="#cf3a1b" />
      <path d="M82 39C88 41 92 45 94 51C88 53 82 49 80 43Z" fill="#3b1023" />
      <circle cx="69" cy="26" r="7.5" fill="#fff" /><circle cx="71" cy="26" r="4" fill={INK} /><circle cx="72.5" cy="24.4" r="1.3" fill="#fff" />
      <path d="M55 113V124M52 124H61M69 111V122M66 122H75" stroke="#cf3a1b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** A torn calendar page: the promised date. */
export function DatePage({ className }: Size) {
  return (
    <svg viewBox="0 0 120 132" className={className} aria-hidden="true">
      <path d="M6 14H114V126L104 121L95 127L84 121L74 127L62 121L52 127L40 121L30 127L18 121L6 126Z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M6 14H114V44H6Z" fill="#cf3a1b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 5V23M88 5V23" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <text x="60" y="37" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff" letterSpacing="2">DEC</text>
      <text x="60" y="101" textAnchor="middle" fontSize="55" fontWeight="600" fill={INK} letterSpacing="-2">12</text>
    </svg>
  );
}

export function Receipt({ className }: Size) {
  return (
    <svg viewBox="0 0 110 150" className={className} aria-hidden="true">
      <path d="M5 5H105V143L95 135L85 143L75 135L65 143L55 135L45 143L35 135L25 143L15 135L5 143Z" fill="#ffcb3d" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 28H70M22 42H88M22 56H60" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".32" />
      <path d="M20 74H90" stroke={INK} strokeWidth="2.5" strokeDasharray="5 5" />
      <text x="55" y="108" textAnchor="middle" fontSize="27" fontWeight="700" fill={INK}>₹4,999</text>
    </svg>
  );
}

export function OrderTag({ className }: Size) {
  return (
    <svg viewBox="0 0 170 84" className={className} aria-hidden="true">
      <path d="M36 5H164V79H36L6 42Z" fill="#a8d8f0" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="35" cy="42" r="8" fill="#f7f3ea" stroke={INK} strokeWidth="3" />
      <path d="M31 38C18 22 8 28 3 14" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <text x="104" y="35" textAnchor="middle" fontSize="15" fontWeight="600" fill={INK} opacity=".7">ORDER</text>
      <text x="104" y="60" textAnchor="middle" fontSize="23" fontWeight="700" fill={INK}>KH-48213</text>
    </svg>
  );
}

export function Letter({ className }: Size) {
  return (
    <svg viewBox="0 0 160 112" className={className} aria-hidden="true">
      <path d="M5 5H155V107H5Z" fill="#f7f3ea" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M5 5L80 64L155 5" fill="#f5b8d8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M5 107L58 47M155 107L102 47" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function PostBox({ className }: Size) {
  return (
    <svg viewBox="0 0 110 190" className={className} aria-hidden="true">
      <path d="M12 176H98V188H12Z" fill="#3b1023" />
      <path d="M18 44H92V178H18Z" fill="#cf3a1b" /><path d="M72 44H92V178H72Z" fill="#a62a10" />
      <path d="M8 44C10 14 100 14 102 44Z" fill="#cf3a1b" /><path d="M6 42H104V54H6Z" fill="#a62a10" />
      <path d="M30 70H80V80H30Z" fill="#3b1023" />
      <path d="M32 98H78V136H32Z" fill="#f7f3ea" /><path d="M39 108H71M39 117H71M39 126H58" stroke="#3b1023" strokeWidth="3.5" />
    </svg>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h}V${y + w / 2}C${x} ${y + w * 0.12} ${x + w * 0.34} ${y + w * 0.16} ${x + w / 2} ${y}C${x + w * 0.66} ${y + w * 0.16} ${x + w} ${y + w * 0.12} ${x + w} ${y + w / 2}V${y + h}Z`;

/** An Indian lane in the afternoon: old houses with arches, wires with parrots, a post box and a small shop. */
export function Lane({ className }: Size) {
  return (
    <svg viewBox="0 0 1000 1080" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="1000" height="1080" fill="#a8d8f0" />
      <circle cx="560" cy="330" r="170" fill="#ffe08a" /><circle cx="560" cy="330" r="118" fill="#ffcb3d" />
      <path d="M0 560C160 470 300 520 420 470C560 420 720 500 1000 430V800H0Z" fill="#8fc9a5" />
      <path d="M250 620C400 540 560 600 760 540V800H250Z" fill="#5fae7e" />
      {/* far temple town */}
      <path d="M430 610V520H470V480C470 455 505 455 505 480V520H560V560H600V500L625 455L650 500V610Z" fill="#f3d9b0" />
      {/* lane */}
      <path d="M430 610H600L860 1080H120Z" fill="#f3e2c0" /><path d="M430 610H480L330 1080H120Z" fill="#dcc08c" />
      {/* left house */}
      <path d="M0 120H330V200H350V230H330L345 1080H0Z" fill="#f0a63c" /><path d="M250 120H330V200H350V230H330L345 1080H250Z" fill="#d3812a" />
      <path d="M0 196H356V232H0ZM0 566H360V600H0Z" fill="#fbe3ac" /><path d="M250 196H356V232H250ZM250 566H360V600H250Z" fill="#e2b364" />
      {range(3).map((i) => <path key={i} d={`M${i * 92 + 12} 120V92H${i * 92 + 36}V120ZM${i * 92 + 58} 120V92H${i * 92 + 82}V120Z`} fill="#f0a63c" />)}
      {range(2).map((i) => <g key={i}><path d={arch(24 + i * 116, 280, 92, 220)} fill="#fbe3ac" /><path d={arch(36 + i * 116, 298, 68, 202)} fill="#0b3d2e" /><path d={`M${36 + i * 116} 440H${104 + i * 116}V500H${36 + i * 116}Z`} fill="#17614a" /></g>)}
      <path d={arch(262, 300, 58, 190)} fill="#3b1023" />
      {range(2).map((i) => <g key={i}><path d={arch(18 + i * 122, 660, 100, 420)} fill="#fbe3ac" /><path d={arch(32 + i * 122, 682, 72, 398)} fill="#7c3b12" /></g>)}
      <path d="M10 500H236V522H10Z" fill="#7c3b12" />{range(9).map((i) => <path key={i} d={`M${20 + i * 25} 522V566`} stroke="#7c3b12" strokeWidth="7" />)}
      {/* right house and shop */}
      <path d="M690 230H1000V1080H650L676 262H664V230Z" fill="#f5b8d8" /><path d="M664 230H760V1080H650L676 262H664Z" fill="#dc8db6" />
      <path d="M654 222H1000V256H654ZM662 548H1000V576H660Z" fill="#fff1f7" />
      {range(2).map((i) => <g key={i}><path d={arch(790 + i * 112, 310, 84, 190)} fill="#fff1f7" /><path d={arch(801 + i * 112, 328, 62, 172)} fill="#3b1023" /><path d={`M${801 + i * 112} 410H${832 + i * 112}V500H${801 + i * 112}Z`} fill="#17614a" /></g>)}
      <path d={arch(690, 330, 48, 160)} fill="#3b1023" />
      <path d="M770 760H1000V1080H770Z" fill="#3b1023" />
      <path d="M740 672H1000V764H716Z" fill="#cf3a1b" />{range(4).map((i) => <path key={i} d={`M${776 + i * 72} 672H${812 + i * 72}L${800 + i * 74} 764H${758 + i * 74}Z`} fill="#fff7e6" />)}
      {range(5).map((i) => <path key={i} d={`M${716 + i * 60} 762a30 26 0 0 0 60 0Z`} fill={i % 2 ? "#fff7e6" : "#cf3a1b"} />)}
      <path d="M786 860H1000V874H786ZM786 950H1000V964H786Z" fill="#7c3b12" />
      {range(5).map((i) => <g key={i}><path d={`M${796 + i * 40} 816h26v44h-26z`} fill={["#ffcb3d", "#a8d8f0", "#3aa868", "#f5b8d8", "#fff7e6"][i]} /><path d={`M${800 + i * 40} 900h30v50h-30z`} fill={["#3aa868", "#fff7e6", "#cf3a1b", "#ffcb3d", "#a8d8f0"][i]} /></g>)}
      {/* wires */}
      <path d="M330 150C480 250 560 250 672 210M330 176C470 296 570 290 672 238" stroke={INK} strokeWidth="4" fill="none" />
      {/* leaves on top */}
      <path d="M560 0C580 60 640 50 668 92C700 138 760 104 790 140C826 180 880 146 912 176C950 206 978 180 1000 200V0Z" fill="#17614a" />
      <path d="M660 0C690 44 740 34 772 70C806 104 860 80 890 112C930 146 968 120 1000 140V0Z" fill="#3aa868" />
      <path d="M0 1010C180 980 420 1060 640 1030C800 1010 900 1040 1000 1020V1080H0Z" fill="#b98a4a" opacity=".5" />
    </svg>
  );
}
