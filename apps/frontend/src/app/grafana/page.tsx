import { redirect } from "next/navigation";

export default function GrafanaShortcutPage() {
  const grafanaUrl =
    process.env.NEXT_PUBLIC_GRAFANA_URL ||
    "http://localhost:3002";

  redirect(
    `${grafanaUrl}/d/signal-lab-overview/signal-lab-overview?orgId=1&from=now-1h&to=now`,
  );
}
