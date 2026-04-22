import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

import { SCENARIO_TYPES, ScenarioType } from "../scenario-type";

export class RunScenarioDto {
  @ApiProperty({
    enum: SCENARIO_TYPES,
    description: "Scenario type. `teapot` is the hidden 5th signal.",
  })
  @IsString()
  @IsIn([...SCENARIO_TYPES])
  type!: ScenarioType;

  @ApiPropertyOptional({
    description: "Free-form label, stored alongside the run",
    maxLength: 120,
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}
