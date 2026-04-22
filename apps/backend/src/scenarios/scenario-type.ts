export const SCENARIO_TYPES = [
  "success",
  "validation_error",
  "system_error",
  "slow_request",
  "teapot",
] as const;

export type ScenarioType = (typeof SCENARIO_TYPES)[number];

export const SCENARIO_STATUSES = ["completed", "failed"] as const;
export type ScenarioStatus = (typeof SCENARIO_STATUSES)[number];
