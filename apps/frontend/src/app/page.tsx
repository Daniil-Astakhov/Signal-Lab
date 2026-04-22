import { DashboardOverview } from "@/components/dashboard-overview";
import { ObservabilityLinks } from "@/components/observability-links";
import { RunHistory } from "@/components/run-history";
import { ScenarioRunner } from "@/components/scenario-runner";
import { HealthIndicator } from "@/components/health-indicator";

export default function Home() {
  return (
    <main className="container mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex min-w-0 items-start justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight">Signal Lab</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Observability playground — metrics, logs and traces from a button click.
          </p>
        </div>
        <div className="shrink-0">
          <HealthIndicator />
        </div>
      </header>

      <DashboardOverview />

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0">
          <ScenarioRunner />
        </div>
        <div className="min-w-0">
          <ObservabilityLinks />
        </div>
      </div>

      <RunHistory />
    </main>
  );
}
