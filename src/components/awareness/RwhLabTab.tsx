import React, { useState } from 'react';
import { CloudRain, ExternalLink, Info } from 'lucide-react';
import type { RwhTopic } from '../../types/awareness';
import type { Language } from '../../types/v2';
import { RwhDiagram } from './RwhDiagram';

interface RwhLabTabProps {
  lang: Language;
  topics: RwhTopic[];
}

export const RwhLabTab: React.FC<RwhLabTabProps> = ({ lang, topics }) => {
  const te = lang === 'te';
  const [roofAreaSqm, setRoofAreaSqm] = useState<number>(100);
  const [annualRainfallMm, setAnnualRainfallMm] = useState<number>(1050);
  const [efficiency, setEfficiency] = useState<number>(0.8);

  const safeArea = Math.max(0, Number.isFinite(roofAreaSqm) ? roofAreaSqm : 0);
  const safeRain = Math.max(0, Number.isFinite(annualRainfallMm) ? annualRainfallMm : 0);
  const safeEff = Math.min(1, Math.max(0.1, Number.isFinite(efficiency) ? efficiency : 0.8));

  // Formula: Collected litres = Roof area (m²) × Rainfall (mm) × Collection efficiency
  const collectedLitres = Math.round(safeArea * safeRain * safeEff);
  const monthlyAvgLitres = Math.round(collectedLitres / 12);

  return (
    <div className="space-y-6">
      {/* Interactive Calculator */}
      <section className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">
              <CloudRain className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
              {te ? 'వర్షపు నీటి సేకరణ కాలిక్యులేటర్' : 'Rainwater Harvesting Calculator'}
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#b6c6d8]">
              {te
                ? 'సేకరించగల నీరు (లీటర్లు) = పైకప్పు విస్తీర్ణం (చ.మీ.) × వార్షిక వర్షపాతం (మి.మీ.) × సేకరణ సామర్థ్యం'
                : 'Collected litres = Roof area (m²) × Annual rainfall (mm) × Collection efficiency'}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24]">
            {te ? 'సైద్ధాంతిక అంచనా మాత్రమే' : 'Theoretical estimate only'}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
            {te ? 'పైకప్పు విస్తీర్ణం (చ.మీ.)' : 'Roof area (square metres)'}
            <input
              type="number"
              min={1}
              max={20000}
              value={roofAreaSqm}
              onChange={(e) => setRoofAreaSqm(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
            {te ? 'వార్షిక వర్షపాతం (మి.మీ.)' : 'Annual rainfall (mm)'}
            <input
              type="number"
              min={50}
              max={5000}
              step={50}
              value={annualRainfallMm}
              onChange={(e) => setAnnualRainfallMm(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
            {te ? `సేకరణ సామర్థ్యం (${Math.round(safeEff * 100)}%)` : `Collection efficiency (${Math.round(safeEff * 100)}%)`}
            <input
              type="range"
              min={0.5}
              max={0.9}
              step={0.05}
              value={safeEff}
              onChange={(e) => setEfficiency(Number(e.target.value))}
              className="mt-3 w-full accent-[#0d9488]"
            />
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#e5edf5] pt-4 sm:grid-cols-3 dark:border-[#1e3552]">
          <div>
            <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
              {te ? 'అంచనా వార్షిక సేకరణ' : 'Estimated annual collection'}
            </div>
            <div className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
              {collectedLitres.toLocaleString('en-IN')} L
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
              {te ? 'సగటు నెలవారీ అంచనా' : 'Monthly average estimate'}
            </div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-[#0369a1] dark:text-[#38bdf8]">
              {monthlyAvgLitres.toLocaleString('en-IN')} L
            </div>
          </div>
          <div className="flex items-start gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0369a1] dark:text-[#38bdf8]" />
            <span>
              {te
                ? 'ఇది కేవలం సైద్ధాంతిక అంచనా మాత్రమే, హామీ ఇచ్చిన వినియోగ లేదా తాగునీరు కాదు. వర్షపాతం మరియు ఫస్ట్-ఫ్లష్ నష్టాలను బట్టి మారుతుంది.'
                : 'This is a theoretical estimate — NOT guaranteed usable or drinkable water. Actual yield depends on roof material, seasonal storms, first-flush diversion, and tank sizing.'}
            </span>
          </div>
        </div>
      </section>

      {/* Educational Topics & Inline Diagrams */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {topics.map((topic) => (
          <article
            key={topic.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
          >
            <div className="space-y-3">
              <h4 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                {te ? topic.titleTe : topic.titleEn}
              </h4>
              <p className="text-sm leading-relaxed text-[#334e68] dark:text-[#cbd9e8]">
                {te ? topic.summaryTe : topic.summaryEn}
              </p>
              {topic.diagramKind && <RwhDiagram kind={topic.diagramKind} lang={lang} />}
              <ul className="space-y-1.5 pl-5 text-xs text-[#334e68] list-disc dark:text-[#cbd9e8]">
                {(te ? topic.keyPointsTe : topic.keyPointsEn).map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#eef3f8] pt-3 text-xs dark:border-[#1a2f4a]">
              {topic.sources.map((src) => (
                <a
                  key={`${topic.id}-${src.name}`}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                >
                  {src.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
