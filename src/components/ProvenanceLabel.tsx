import React from 'react';
import type { DataProvenance } from '../../shared/types.ts';

const PROVENANCE_LABELS: Record<DataProvenance, string> = {
  live_api: 'Live External API',
  latest_published: 'Published Report',
  historical_verified: 'Verified Historical Series',
  imported_dataset: 'Imported Dataset',
  reference_snapshot: 'Reference Snapshot (Demo Baseline)',
};

export const ProvenanceLabel: React.FC<{
  source?: string;
  period?: string | null;
  provenance?: DataProvenance | string;
  extra?: string;
}> = ({ source, period, provenance, extra }) => {
  const parts: string[] = [];
  if (source) parts.push(source);
  if (period) parts.push(`Period: ${period}`);
  if (provenance) {
    parts.push(PROVENANCE_LABELS[provenance as DataProvenance] || provenance);
  }
  if (extra) parts.push(extra);

  return (
    <p className="text-xs text-[#64748B] leading-relaxed">
      {parts.join(' · ')}
    </p>
  );
};
