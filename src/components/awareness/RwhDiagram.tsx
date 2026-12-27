import React from 'react';
import type { Language } from '../../types/v2';

interface RwhDiagramProps {
  kind: 'rooftop' | 'recharge_pit' | 'storage_tank' | 'apartment';
  lang: Language;
}

export const RwhDiagram: React.FC<RwhDiagramProps> = ({ kind, lang }) => {
  const te = lang === 'te';

  if (kind === 'recharge_pit') {
    return (
      <svg
        viewBox="0 0 420 190"
        className="w-full rounded-xl border border-[#d8e3ee] bg-[#f8fbfe] dark:border-[#1e3552] dark:bg-[#071324]"
        role="img"
        aria-label={te ? 'రీచార్జ్ పిట్ రేఖాచిత్రం' : 'Layered groundwater recharge pit diagram'}
      >
        <rect x="0" y="0" width="420" height="44" fill="#e0f2fe" opacity="0.5" />
        <line x1="20" y1="44" x2="400" y2="44" stroke="#64748b" strokeWidth="2" />
        {/* Inlet pipe */}
        <path d="M 30 22 L 150 22 L 150 66" fill="none" stroke="#0369a1" strokeWidth="8" strokeLinejoin="round" />
        <text x="26" y="15" fontSize="11" fill="#0b2545" fontWeight="600">
          {te ? 'ఫిల్టర్ చేసిన వర్షపు నీరు' : 'Filtered rainwater'}
        </text>
        {/* Pit enclosure */}
        <rect x="130" y="54" width="180" height="114" rx="6" fill="#ffffff" stroke="#0b2545" strokeWidth="2" />
        {/* Sand layer */}
        <rect x="132" y="56" width="176" height="32" fill="#fde68a" />
        <text x="220" y="76" fontSize="11" textAnchor="middle" fill="#78350f" fontWeight="600">
          {te ? 'ముతక ఇసుక పొర' : 'Coarse sand layer'}
        </text>
        {/* Gravel layer */}
        <rect x="132" y="88" width="176" height="36" fill="#cbd5e1" />
        <text x="220" y="110" fontSize="11" textAnchor="middle" fill="#1e293b" fontWeight="600">
          {te ? 'చిన్న కంకర పొర' : 'Gravel layer'}
        </text>
        {/* Boulders layer */}
        <rect x="132" y="124" width="176" height="42" fill="#94a3b8" />
        <text x="220" y="149" fontSize="11" textAnchor="middle" fill="#0f172a" fontWeight="600">
          {te ? 'పెద్ద రాళ్ల పొర' : 'Boulder layer'}
        </text>
        {/* Percolation arrows */}
        <path d="M 180 170 L 180 184 M 220 170 L 220 184 M 260 170 L 260 184" stroke="#0d9488" strokeWidth="2.5" />
        <text x="322" y="110" fontSize="10" fill="#0d9488" fontWeight="600">
          {te ? 'భూగర్భ రీచార్జ్' : 'Soil percolation'}
        </text>
        <text x="322" y="124" fontSize="10" fill="#475569">
          {te ? 'సెప్టిక్ ట్యాంక్‌కు' : 'Keep away from'}
        </text>
        <text x="322" y="137" fontSize="10" fill="#475569">
          {te ? 'దూరంగా నిర్మించండి' : 'septic tanks'}
        </text>
      </svg>
    );
  }

  if (kind === 'storage_tank') {
    return (
      <svg
        viewBox="0 0 420 180"
        className="w-full rounded-xl border border-[#d8e3ee] bg-[#f8fbfe] dark:border-[#1e3552] dark:bg-[#071324]"
        role="img"
        aria-label={te ? 'వర్షపు నీటి నిల్వ ట్యాంక్ రేఖాచిత్రం' : 'Rainwater storage tank diagram'}
      >
        <path d="M 24 34 L 118 34 L 118 76 L 146 76" fill="none" stroke="#0369a1" strokeWidth="7" strokeLinejoin="round" />
        <rect x="64" y="42" width="28" height="28" rx="4" fill="#0d9488" />
        <text x="78" y="60" fontSize="9" fill="#ffffff" textAnchor="middle" fontWeight="700">
          {te ? 'ఫిల్టర్' : 'Mesh'}
        </text>
        <rect x="148" y="52" width="136" height="96" rx="8" fill="#0369a1" opacity="0.16" stroke="#0369a1" strokeWidth="2.5" />
        <rect x="150" y="96" width="132" height="50" rx="4" fill="#38bdf8" opacity="0.6" />
        <rect x="180" y="42" width="72" height="10" rx="3" fill="#0b2545" />
        <text x="216" y="84" fontSize="11" fill="#0b2545" textAnchor="middle" fontWeight="700">
          {te ? 'మూత ఉన్న ట్యాంక్' : 'Covered tank'}
        </text>
        <text x="216" y="122" fontSize="10" fill="#0b2545" textAnchor="middle">
          {te ? 'నాన్-డ్రింకింగ్ నిల్వ' : 'Non-potable storage'}
        </text>
        {/* Overflow to recharge */}
        <path d="M 284 72 L 348 72 L 348 134" fill="none" stroke="#0d9488" strokeWidth="5" strokeLinejoin="round" />
        <rect x="318" y="134" width="60" height="28" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
        <text x="348" y="152" fontSize="9.5" fill="#0f172a" textAnchor="middle" fontWeight="600">
          {te ? 'రీచార్జ్ పిట్' : 'Recharge'}
        </text>
        <text x="330" y="64" fontSize="9.5" fill="#0d9488" fontWeight="600" textAnchor="middle">
          {te ? 'ఓవర్‌ఫ్లో' : 'Overflow'}
        </text>
      </svg>
    );
  }

  // rooftop & apartment shared flow
  const isApt = kind === 'apartment';
  return (
    <svg
      viewBox="0 0 420 170"
      className="w-full rounded-xl border border-[#d8e3ee] bg-[#f8fbfe] dark:border-[#1e3552] dark:bg-[#071324]"
      role="img"
      aria-label={
        isApt
          ? te ? 'అపార్ట్‌మెంట్ వర్షపు నీటి సేకరణ రేఖాచిత్రం' : 'Apartment rooftop rainwater flow diagram'
          : te ? 'పైకప్పు వర్షపు నీటి సేకరణ రేఖాచిత్రం' : 'Rooftop rainwater collection flow diagram'
      }
    >
      {/* Rain streaks */}
      <g stroke="#38bdf8" strokeWidth="2" strokeLinecap="round">
        <line x1="65" y1="12" x2="58" y2="28" />
        <line x1="100" y1="10" x2="93" y2="26" />
        <line x1="135" y1="14" x2="128" y2="30" />
      </g>
      {/* Roof / building */}
      <rect x="42" y="42" width={isApt ? 112 : 104} height={isApt ? 98 : 74} rx="4" fill="#e2e8f0" stroke="#0b2545" strokeWidth="2" />
      <rect x="34" y="36" width={isApt ? 128 : 120} height="10" rx="2" fill="#0b2545" />
      <text x="98" y="66" fontSize="11" fill="#0b2545" textAnchor="middle" fontWeight="700">
        {isApt ? (te ? 'అపార్ట్‌మెంట్ డాబా' : 'Apartment terrace') : (te ? 'పైకప్పు' : 'Rooftop catchment')}
      </text>
      {/* Downpipe */}
      <path d={`M ${isApt ? 154 : 146} 46 L 194 46 L 194 106 L 236 106`} fill="none" stroke="#0369a1" strokeWidth="6" strokeLinejoin="round" />
      {/* First-flush drop */}
      <line x1="194" y1="106" x2="194" y2="146" stroke="#b45309" strokeWidth="5" />
      <rect x="174" y="138" width="40" height="16" rx="3" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
      <text x="194" y="164" fontSize="9.5" fill="#92400e" textAnchor="middle" fontWeight="600">
        {te ? 'ఫస్ట్-ఫ్లష్' : 'First-flush'}
      </text>
      {/* Filter */}
      <rect x="236" y="88" width="66" height="36" rx="6" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2" />
      <text x="269" y="110" fontSize="10.5" fill="#0f766e" textAnchor="middle" fontWeight="700">
        {te ? 'ఫిల్టర్' : 'Filter'}
      </text>
      <line x1="302" y1="106" x2="328" y2="106" stroke="#0d9488" strokeWidth="5" />
      {/* Destination */}
      <rect x="328" y="82" width="76" height="52" rx="6" fill="#0369a1" />
      <text x="366" y="104" fontSize="10.5" fill="#ffffff" textAnchor="middle" fontWeight="700">
        {isApt ? (te ? 'సంప్ / పిట్' : 'Sump / Pit') : (te ? 'ట్యాంక్ / పిట్' : 'Tank / Pit')}
      </text>
      <text x="366" y="120" fontSize="9.5" fill="#bae6fd" textAnchor="middle">
        {te ? 'భూగర్భ రీచార్జ్' : 'Recharge'}
      </text>
    </svg>
  );
};
