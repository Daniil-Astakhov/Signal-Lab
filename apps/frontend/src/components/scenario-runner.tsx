"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Play } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { runScenario, ScenarioType } from "@/lib/api";

const schema = z.object({
  type: z.enum([
    "success",
    "validation_error",
    "system_error",
    "slow_request",
    "teapot",
  ]),
  name: z.string().max(120).optional(),
});
type FormValues = z.infer<typeof schema>;

const scenarioLabels: Record<ScenarioType, { title: string; hint: string }> = {
  success: { title: "Success (200)", hint: "info log + counter + histogram" },
  validation_error: {
    title: "Validation error (400)",
    hint: "warn log + Sentry breadcrumb",
  },
  system_error: {
    title: "System error (500)",
    hint: "error log + Sentry capture",
  },
  slow_request: {
    title: "Slow request (2–5s)",
    hint: "latency histogram spike",
  },
  teapot: {
    title: "I'm a teapot (418)",
    hint: "bonus scenario — signal: 42",
  },
};

export function ScenarioRunner() {
  const qc = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "success", name: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      runScenario({ type: values.type, name: values.name || undefined }),
    onSuccess: (run) => {
      toast.success(`Scenario ${run.type} completed`, {
        description: `id ${run.id} · ${run.duration ?? 0} ms`,
      });
      qc.invalidateQueries({ queryKey: ["runs"] });
    },
    onError: (err: Error) => {
      toast.error("Scenario failed", { description: err.message });
      qc.invalidateQueries({ queryKey: ["runs"] });
    },
  });

  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  const currentType = form.watch("type");

  return (
    <Card className="w-full min-w-0">
      <CardHeader>
        <CardTitle>Run scenario</CardTitle>
        <CardDescription>
          Pick a signal type. The backend will persist a run, emit metrics,
          log structured JSON, and surface errors to Sentry.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Scenario type</Label>
            <Select
              value={form.watch("type")}
              onValueChange={(v) => form.setValue("type", v as ScenarioType)}
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(scenarioLabels) as ScenarioType[]).map((t) => (
                  <SelectItem key={t} value={t}>
                    {scenarioLabels[t].title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Signals: {scenarioLabels[currentType].hint}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Label (optional)</Label>
            <Input
              id="name"
              placeholder="e.g. payment-retry-demo"
              {...form.register("name")}
            />
          </div>

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="w-full"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run scenario
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
