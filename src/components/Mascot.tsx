import { memo } from 'react';

type MascotProps = { compact?: boolean; wave?: boolean };
function Mascot({ compact = false, wave = true }: MascotProps) {
  return (
    <svg className={compact ? 'mascot mascot-compact' : 'mascot'} viewBox="0 0 500 390" role="img" aria-label="Piko si beruang kecil mengajak belajar">
      <defs>
        <linearGradient id="pikobody" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#ffcb75"/><stop offset="1" stopColor="#ff9e72"/></linearGradient>
        <linearGradient id="pikoshirt" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#9b8bff"/><stop offset="1" stopColor="#7258e9"/></linearGradient>
        <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#46358c" floodOpacity=".16"/></filter>
      </defs>
      <ellipse cx="250" cy="342" rx="164" ry="24" fill="#6b62c8" opacity=".1"/>
      <circle cx="392" cy="80" r="31" fill="#ffd86e" opacity=".85"/>
      <path d="M70 310c24-44 49-55 75-34 20-43 65-48 82-9 31-31 71-24 85 13 28-23 66-8 74 30H70Z" fill="#a9dfbd" opacity=".8"/>
      <path d="M78 313c23-25 44-32 64-20m217 0c14-20 34-24 57-7" stroke="#65b98b" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <g filter="url(#softShadow)">
        <path d="M152 172c-19-22-17-57 3-75 19-17 45-10 57 14m82 0c13-25 39-31 58-14 20 18 22 53 3 75" fill="url(#pikobody)" stroke="#d77e65" strokeWidth="5"/>
        <ellipse cx="250" cy="272" rx="110" ry="94" fill="url(#pikobody)" stroke="#d77e65" strokeWidth="5"/>
        <path d="M174 250c-33 6-49 32-42 57 7 24 29 34 51 24m134-81c33 6 49 32 42 57-7 24-29 34-51 24" fill="url(#pikobody)" stroke="#d77e65" strokeWidth="5"/>
        <path d="M181 237c6-47 34-82 69-82s63 35 69 82v24c0 42-30 76-69 76s-69-34-69-76v-24Z" fill="url(#pikobody)" stroke="#d77e65" strokeWidth="5"/>
        <ellipse cx="250" cy="272" rx="43" ry="39" fill="#ffe8c8"/>
        <ellipse cx="221" cy="220" rx="8" ry="12" fill="#3c3153"/><ellipse cx="279" cy="220" rx="8" ry="12" fill="#3c3153"/>
        <circle cx="218" cy="216" r="3" fill="#fff"/><circle cx="276" cy="216" r="3" fill="#fff"/>
        <ellipse cx="250" cy="247" rx="10" ry="7" fill="#67435a"/>
        <path d="M239 260c7 8 16 8 23 0" stroke="#67435a" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <ellipse cx="198" cy="247" rx="11" ry="6" fill="#f17d80" opacity=".6"/><ellipse cx="302" cy="247" rx="11" ry="6" fill="#f17d80" opacity=".6"/>
        <path d="M184 300c19-21 42-29 66-29s47 8 66 29v49H184v-49Z" fill="url(#pikoshirt)"/>
        <path d="M243 294h14v31h-14z" fill="#fff" opacity=".9"/>
        <path d="M202 348c-15 10-16 25-1 31 14 6 29-1 35-12m62-19c15 10 16 25 1 31-14 6-29-1-35-12" fill="#ffbd7b" stroke="#d77e65" strokeWidth="5" strokeLinecap="round"/>
        {wave && <g className="mascot-wave"><path d="M325 180c20-24 25-47 11-61-12-11-28-2-28 13" fill="none" stroke="#d77e65" strokeWidth="8" strokeLinecap="round"/><path d="M335 120c6-20 19-26 30-20 12 7 8 25-7 39m-22-27c-4-22 6-35 18-34 14 1 17 19 8 37" fill="#ffbd7b" stroke="#d77e65" strokeWidth="5" strokeLinecap="round"/></g>}
      </g>
      <path d="M103 116l8-17 8 17 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3Z" fill="#ffbe63"/>
      <path d="M388 220l5-11 5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="#ff8d84"/>
      <path d="M110 225c10-11 22-11 31 0" stroke="#80cba2" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <g transform="translate(333 48) rotate(10)"><rect width="83" height="48" rx="16" fill="#fff"/><text x="41.5" y="32" textAnchor="middle" fontSize="24" fontWeight="900" fill="#7357ee">A B C</text></g>
    </svg>
  );
}
export default memo(Mascot);
