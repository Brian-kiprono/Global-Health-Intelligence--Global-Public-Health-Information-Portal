import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { Indicator } from '../../shared/types.ts';

export interface MapObservationPoint {
  countryCode: string;
  countryName: string;
  numericCode: string;
  regionCode: string;
  value: number | null;
  valueStatus: string;
  provenance: string;
  reportingPeriod: string;
  sourceName: string;
}

interface WorldHealthMapProps {
  indicator: Indicator | null;
  observations: MapObservationPoint[];
  selectedCountryCode?: string | null;
  onSelectCountry: (countryCode: string) => void;
}

interface GeoFeature {
  type: string;
  id?: string | number;
  properties?: { name?: string };
  geometry: GeoJSON.Geometry;
}

const COLOR_STOPS_POSITIVE = ['#DBEAFE', '#93C5FD', '#3B82F6', '#1E40AF', '#0F2537'];
const COLOR_STOPS_BURDEN = ['#FEF3C7', '#FCD34D', '#F59E0B', '#B45309', '#78350F'];

function interpolateBucket(value: number, min: number, max: number, higherIsBetter: boolean | null): string {
  const palette = higherIsBetter === false ? COLOR_STOPS_BURDEN : COLOR_STOPS_POSITIVE;
  if (max <= min) return palette[2];
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const idx = Math.min(palette.length - 1, Math.floor(ratio * palette.length));
  return palette[idx];
}

export const WorldHealthMap: React.FC<WorldHealthMapProps> = ({
  indicator,
  observations,
  selectedCountryCode,
  onSelectCountry,
}) => {
  const [zoom, setZoom] = useState(1);
  const [hovered, setHovered] = useState<{
    name: string;
    obs?: MapObservationPoint;
  } | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'table'>('map');

  const countriesGeo = useMemo(() => {
    const topo = worldAtlas as unknown as Parameters<typeof feature>[0];
    const obj = (worldAtlas as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects
      .countries;
    const fc = feature(topo, obj) as unknown as { features: GeoFeature[] };
    return fc.features.filter((f) => String(f.id) !== '010'); // Exclude Antarctica for cleaner analytical framing
  }, []);

  const pathGenerator = useMemo(() => {
    const projection = geoNaturalEarth1().scale(172).translate([475, 252]);
    return geoPath().projection(projection);
  }, []);

  const obsByNumeric = useMemo(() => {
    const map = new Map<string, MapObservationPoint>();
    for (const o of observations) {
      if (o.numericCode) {
        map.set(o.numericCode.padStart(3, '0'), o);
      }
    }
    return map;
  }, [observations]);

  const { minVal, maxVal } = useMemo(() => {
    const vals = observations.map((o) => o.value).filter((v): v is number => typeof v === 'number');
    if (vals.length === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...vals), maxVal: Math.max(...vals) };
  }, [observations]);

  const palette = indicator?.higherIsBetter === false ? COLOR_STOPS_BURDEN : COLOR_STOPS_POSITIVE;

  return (
    <div className="bg-white border border-[#E5E0D8] rounded-md overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E5E0D8] bg-[#FBF9F5]">
        <div>
          <h3 className="font-serif text-base font-semibold text-[#0F2537]">
            {indicator ? indicator.name : 'Geographic Distribution'}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            {indicator
              ? `${indicator.sourceName || indicator.sourceId} · Unit: ${indicator.unit} · Hatched regions indicate unavailable or non-applicable observations`
              : 'Select an indicator to visualize geographic coverage'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-[#E5E0D8] rounded bg-white p-0.5" role="group" aria-label="View format">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'map'
                  ? 'bg-[#0F2537] text-white'
                  : 'text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              Map View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'table'
                  ? 'bg-[#0F2537] text-white'
                  : 'text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              Accessible Table
            </button>
          </div>

          {viewMode === 'map' && (
            <div className="inline-flex items-center border border-[#E5E0D8] rounded bg-white">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.3).toFixed(1))))}
                className="p-1.5 text-[#334155] hover:bg-[#F3EFE8] focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
                aria-label="Zoom in map"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(1))))}
                className="p-1.5 text-[#334155] hover:bg-[#F3EFE8] border-x border-[#E5E0D8] focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
                aria-label="Zoom out map"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="p-1.5 text-[#334155] hover:bg-[#F3EFE8] focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
                aria-label="Reset map zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="relative bg-[#F7F5F0]">
          <div className="overflow-auto">
            <svg
              viewBox="0 0 960 470"
              className="w-full h-auto min-h-[280px] max-h-[500px] select-none transition-transform duration-200"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              role="img"
              aria-label={`World choropleth map for ${indicator?.name || 'health indicator'}`}
            >
              <defs>
                <pattern
                  id="unavailable-hatch"
                  width="6"
                  height="6"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="6" height="6" fill="#EBE6DD" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#CFC7B8" strokeWidth="1.5" />
                </pattern>
              </defs>

              <g>
                {countriesGeo.map((geo, idx) => {
                  const numId = String(geo.id || '').padStart(3, '0');
                  const obs = obsByNumeric.get(numId);
                  const d = pathGenerator(geo as unknown as Parameters<typeof pathGenerator>[0]) || '';
                  const isSelected = Boolean(obs && selectedCountryCode === obs.countryCode);
                  const hasNumeric = obs && obs.value !== null && obs.valueStatus !== 'unavailable';

                  const fill = hasNumeric
                    ? interpolateBucket(obs.value!, minVal, maxVal, indicator?.higherIsBetter ?? null)
                    : obs
                      ? 'url(#unavailable-hatch)'
                      : '#EAE6DF';

                  const labelName = obs?.countryName || geo.properties?.name || 'Territory';

                  return (
                    <path
                      key={`${numId}-${idx}`}
                      d={d}
                      fill={fill}
                      stroke={isSelected ? '#0F2537' : '#FFFFFF'}
                      strokeWidth={isSelected ? 1.6 : 0.6}
                      tabIndex={obs ? 0 : -1}
                      role={obs ? 'button' : undefined}
                      aria-label={
                        obs
                          ? `${obs.countryName}: ${
                              hasNumeric ? `${obs.value} ${indicator?.unit || ''}` : 'Data unavailable'
                            } (${obs.reportingPeriod})`
                          : undefined
                      }
                      className={obs ? 'cursor-pointer transition-opacity hover:opacity-85 focus:outline-none' : ''}
                      onMouseEnter={() => setHovered({ name: labelName, obs })}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered({ name: labelName, obs })}
                      onBlur={() => setHovered(null)}
                      onClick={() => {
                        if (obs) onSelectCountry(obs.countryCode);
                      }}
                      onKeyDown={(e) => {
                        if (obs && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          onSelectCountry(obs.countryCode);
                        }
                      }}
                    />
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Readout bar below map (no floating overlay obscuring geography) */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-white border-t border-[#E5E0D8] text-xs">
            <div className="min-h-[20px] text-[#0F2537]">
              {hovered ? (
                hovered.obs ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <strong className="font-semibold">{hovered.obs.countryName}</strong>
                    <span className="text-[#64748B]">·</span>
                    <span className="font-mono tabular-nums font-medium">
                      {hovered.obs.value !== null && hovered.obs.valueStatus !== 'unavailable'
                        ? `${hovered.obs.value} ${indicator?.unit || ''}`
                        : 'Unavailable / Non-applicable'}
                    </span>
                    <span className="text-[#64748B]">·</span>
                    <span className="text-[#64748B]">
                      Period {hovered.obs.reportingPeriod} · {hovered.obs.sourceName}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#64748B]">
                    {hovered.name} — Not in active observation cohort (click a highlighted country to inspect profile)
                  </span>
                )
              ) : (
                <span className="text-[#64748B]">
                  Hover or focus any highlighted country to inspect value, period, and source. Click to open full country profile.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0" aria-label="Choropleth legend">
              <span className="text-[#64748B] font-mono tabular-nums">
                {minVal.toFixed(1)}
              </span>
              <div className="flex items-center">
                {palette.map((hex) => (
                  <span key={hex} className="w-5 h-3 inline-block border-y border-[#E5E0D8]" style={{ backgroundColor: hex }} />
                ))}
              </div>
              <span className="text-[#64748B] font-mono tabular-nums">
                {maxVal.toFixed(1)} {indicator?.unit || ''}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#64748B] ml-2">
                <span
                  className="w-4 h-3 inline-block border border-[#CBD5E1]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, #EBE6DD, #EBE6DD 2px, #CFC7B8 2px, #CFC7B8 4px)',
                  }}
                />
                Unavailable
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[460px]">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#FBF9F5] border-b border-[#E5E0D8] text-xs text-[#64748B] sticky top-0">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Country</th>
                <th className="py-2.5 px-4 font-semibold">Region</th>
                <th className="py-2.5 px-4 font-semibold text-right">Value ({indicator?.unit})</th>
                <th className="py-2.5 px-4 font-semibold">Period</th>
                <th className="py-2.5 px-4 font-semibold">Source & Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {observations.map((o) => (
                <tr
                  key={`${o.countryCode}-${o.reportingPeriod}`}
                  className="hover:bg-[#FBF9F5] cursor-pointer"
                  onClick={() => onSelectCountry(o.countryCode)}
                >
                  <td className="py-2.5 px-4 font-medium text-[#0F2537]">{o.countryName}</td>
                  <td className="py-2.5 px-4 text-[#64748B]">{o.regionCode}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0F2537]">
                    {o.value !== null && o.valueStatus !== 'unavailable' ? o.value : 'Unavailable'}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-[#64748B]">{o.reportingPeriod}</td>
                  <td className="py-2.5 px-4 text-xs text-[#64748B]">
                    {o.sourceName} · {o.provenance === 'live_api' ? 'Live API' : 'Reference Snapshot'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
