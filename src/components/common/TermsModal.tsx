import React from 'react';
import { FileText, ShieldCheck, X } from 'lucide-react';
import type { Language } from '../../types/v2';

interface TermsModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, lang, onClose }) => {
  if (!open) return null;
  const te = lang === 'te';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={te ? 'నిబంధనలు, గోప్యత & కాపీరైట్' : 'Terms, Conditions & Copyright'}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071B35]/60 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="va-glass-strong flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#19C7D8]/30 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#071B35] via-[#08557F] to-[#087CA7] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#7de6f0]" />
            <div>
              <h2 className="text-base font-extrabold">
                {te ? 'నిబంధనలు, షరతులు & కాపీరైట్' : 'Terms & Conditions & Copyright'}
              </h2>
              <p className="text-[11px] text-[#d2fbff]">
                {te ? 'వైజాగ్ ఆక్వా · విశాఖపట్నం' : 'Vizag Aqua · Visakhapatnam · Effective Dec 2026'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terms"
            className="rounded-xl p-2 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-[#142D40] sm:p-6 dark:text-[#d6e8f4]">
          <section className="space-y-1.5 rounded-2xl border border-amber-300/60 bg-amber-50/75 p-4 dark:border-amber-700/50 dark:bg-amber-950/35">
            <h3 className="font-bold text-amber-900 dark:text-amber-200">
              {te ? '1. ధరలు డిమాండ్ ఆధారంగా మారవచ్చు' : '1. Prices May Vary on Demand'}
            </h3>
            <p className="text-amber-900/90 dark:text-amber-100/90">
              {te
                ? '20L RO క్యాన్లు, బాటిల్ కేసులు & ట్యాంకర్ల ధరలు అంచనా మాత్రమే. డిమాండ్, దూరం, డెలివరీ సమయం, సీజన్, ఇంధన ఖర్చులు, GST మరియు పార్ట్‌నర్ లభ్యత ఆధారంగా తుది ధరలు మారవచ్చు.'
                : 'All displayed prices for 20L RO cans, bottled cases, and water tankers are indicative estimates and may vary based on real-time demand, seasonal water availability, distance, delivery slot, fuel costs, applicable GST, and supplier/partner rates until formally confirmed.'}
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? '2. సరఫరా & డెలివరీ విధానం' : '2. Fulfillment Policy'}
            </h3>
            <p>
              {te
                ? 'వ్యక్తిగత 20L RO క్యాన్లు RO హబ్ వద్ద పికప్ మాత్రమే (వ్యక్తిగత హోమ్ డెలివరీ లేదు). కంపెనీలు, ఐటీ పార్కులు, గేటెడ్ కమ్యూనిటీలు, అపార్ట్‌మెంట్లు, హోటళ్లు, ఆసుపత్రులు & ఈవెంట్లకు మా ధృవీకరించిన పార్ట్‌నర్లు బల్క్ డెలివరీ అందిస్తారు.'
                : 'Individual 20L RO cans are fulfilled through RO Hub Self-Pickup only (no individual single-can home delivery). Consolidated partner delivery serves companies, IT parks, gated communities, apartments, hotels, hospitals, events, and bulk tankers.'}
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? '3. ప్రోటోటైప్ & లోకల్-ఫస్ట్ ప్రివ్యూ' : '3. Prototype Preview & Local Data'}
            </h3>
            <p>
              {te
                ? 'ఈ వెర్షన్ లోకల్-ఫస్ట్ ప్రోటోటైప్ ప్రివ్యూగా పనిచేస్తుంది. బుకింగ్‌లు, కోట్‌లు, కమ్యూనిటీ పోస్ట్‌లు మరియు నివేదికలు మీ పరికరంలోనే సేవ్ అవుతాయి. ప్రివ్యూ సమయంలో నిజమైన ఆన్‌లైన్ చెల్లింపులు జరగవు.'
                : 'This release currently runs as a local-first prototype preview. Bookings, B2B quotes, partner submissions, reports, and community activity stay privately on your device (IndexedDB / localStorage). No real online payments are processed during preview.'}
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? '4. వాతావరణం & మూడవ పక్ష డేటా' : '4. Weather, Maps & Safety Disclaimer'}
            </h3>
            <p>
              {te
                ? 'వాతావరణం & వర్షపు అంచనాలు Open-Meteo నుండి వస్తాయి మరియు ఖచ్చితమైన హామీ కాదు. అధికారిక తుఫాను/వర్షపు హెచ్చరికలకు IMD, విశాఖ CWC లేదా AP SDMA చూడండి. మ్యాప్ డేటా OpenStreetMap (ODbL).'
                : 'Weather and rainfall estimates are sourced from Open-Meteo and are not guaranteed. Always follow official cyclone, flood, and heatwave advisories from IMD Mausam, IMD Visakhapatnam CWC, and AP SDMA. Sample water quality logs are illustrative — verify lab/FSSAI certificates directly with suppliers. Map tiles © OpenStreetMap contributors (ODbL).'}
            </p>
          </section>

          <section className="flex items-start gap-2.5 rounded-2xl border border-[#087CA7]/15 bg-[#E7F8FA]/65 p-4 dark:border-[#19C7D8]/25 dark:bg-[#087CA7]/15">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
            <div className="space-y-1">
              <h3 className="font-bold text-[#071B35] dark:text-[#eef7fb]">
                © 2026 Vizag Aqua. All rights reserved.
              </h3>
              <p className="text-[11px] opacity-85">
                {te
                  ? 'వైజాగ్ ఆక్వా పేరు, లోగో, ఆక్వా బడ్డీ మస్కట్ మరియు యాప్ డిజైన్ కాపీరైట్ ద్వారా రక్షించబడ్డాయి.'
                  : 'The Vizag Aqua name, logo, Aqua Buddy mascot, UI design, and original source documentation are protected by copyright. Third-party open datasets retain their respective licenses.'}
              </p>
            </div>
          </section>
        </div>

        <div className="flex justify-end border-t border-[#087CA7]/10 px-5 py-3 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="va-gradient-cta min-h-[40px] rounded-xl px-5 text-xs font-bold text-white cursor-pointer"
          >
            {te ? 'అర్థమైంది' : 'I Understand'}
          </button>
        </div>
      </div>
    </div>
  );
};
