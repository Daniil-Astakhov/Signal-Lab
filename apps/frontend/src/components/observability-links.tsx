import { Activity, BarChart3, FileText, Siren } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const sentryDsnConfigured = Boolean(process.env.NEXT_PUBLIC_SENTRY_URL);
const grafanaBase =
  process.env.NEXT_PUBLIC_GRAFANA_URL || "http://localhost:3002";
const prometheusBase =
  process.env.NEXT_PUBLIC_PROMETHEUS_URL || "http://localhost:9090";

const links = [
  {
    label: "Grafana dashboard",
    href: `${grafanaBase}/d/signal-lab-overview/signal-lab-overview?orgId=1&from=now-1h&to=now`,
    hint: "Opens the provisioned Signal Lab Overview dashboard directly",
    icon: BarChart3,
  },
  {
    label: "Prometheus",
    href:
      `${prometheusBase}/graph?g0.expr=` +
      encodeURIComponent("sum by (type, status) (scenario_runs_total)") +
      "&g0.tab=0&g0.display_mode=lines&g0.range_input=1h",
    hint: "Opens Prometheus with a prefilled scenario_runs_total query",
    icon: Activity,
  },
  {
    label: "Loki (via Grafana Explore)",
    href:
      `${grafanaBase}/explore?orgId=1&left=` +
      encodeURIComponent(
        JSON.stringify({
          datasource: "loki",
          queries: [
            {
              refId: "A",
              expr: '{app="signal-lab",component="backend"} | json',
            },
          ],
          range: { from: "now-1h", to: "now" },
        }),
      ),
    hint: 'Opens Explore with `{app="signal-lab",component="backend"} | json` prefilled',
    icon: FileText,
  },
  {
    label: "Sentry",
    href: process.env.NEXT_PUBLIC_SENTRY_URL || null,
    hint: sentryDsnConfigured
      ? "Configured project — triggered by system_error"
      : "Configure SENTRY_DSN and open your project manually",
    icon: Siren,
  },
];

export function ObservabilityLinks() {
  return (
    <Card className="w-full min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle>Where to look</CardTitle>
        <CardDescription>
          Verify each signal in the corresponding pane.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2.5">
          {links.map(({ label, href, hint, icon: Icon }) => (
            <li key={label} className="min-w-0 max-w-full">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-w-0 max-w-full items-start gap-3 rounded-md border border-border bg-card/40 p-3 transition-colors hover:border-foreground/30"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-tight">{label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {hint}
                    </p>
                    <p className="mt-0.5 break-all text-[11px] text-muted-foreground/80">
                      {href}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="flex min-w-0 max-w-full items-start gap-3 rounded-md border border-border bg-card/40 p-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">{label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {hint}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                      No public link until DSN/project URL is configured
                    </p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
