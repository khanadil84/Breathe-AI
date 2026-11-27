import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useImpact, usePreferences } from '../app/providers/AppProviders';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { DemoBadge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import {
  ActionLogger,
  CalculatorPanel,
  ImpactCharts,
  ImpactStats,
} from '../components/impact/ImpactPanels';

/**
 * Module 6 — Impact Calculator.
 * Headline totals, interactive what-if estimation and weekly/monthly charts.
 */
export default function ImpactCalculatorPage() {
  useDocumentTitle('Impact Calculator');
  const { preferences } = usePreferences();
  const { logCustom, resetImpact } = useImpact();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleApplyEstimate = (estimate: {
    kgCo2Avoided: number;
    kwhSaved: number;
    tripsAvoided: number;
  }) => {
    logCustom(estimate);
  };

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 06 · Impact Calculator"
        title="Turn daily habits into measurable impact"
        description="CO₂ avoided, energy saved and trips replaced — with weekly and monthly views over a seeded 30-day demo history."
        actions={
          <>
            <DemoBadge />
            <Button variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => setConfirmReset(true)}>
              Reset log
            </Button>
          </>
        }
      />

      <ImpactStats />

      <ImpactCharts animate={preferences.enableAnimations} />

      <div className="grid gap-6 xl:grid-cols-2">
        <ActionLogger />
        <CalculatorPanel onApply={handleApplyEstimate} />
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset the impact log?"
        message="Your logged actions are replaced with the original 30-day demonstration history. Household profile and routine progress are untouched."
        confirmLabel="Reset log"
        destructive
        onConfirm={() => {
          resetImpact();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
