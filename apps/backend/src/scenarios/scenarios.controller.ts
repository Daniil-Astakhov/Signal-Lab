import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { RunScenarioDto } from "./dto/run-scenario.dto";
import { ScenariosService } from "./scenarios.service";

@ApiTags("scenarios")
@Controller("scenarios")
export class ScenariosController {
  constructor(private readonly scenarios: ScenariosService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      "Compatibility alias for the assignment walkthrough. Equivalent to POST /api/scenarios/run.",
  })
  async runAlias(@Body() dto: RunScenarioDto) {
    return this.scenarios.run(dto);
  }

  @Post("run")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      "Run a scenario. Emits a log line, a Prometheus sample and (for system_error) a Sentry event.",
  })
  async run(@Body() dto: RunScenarioDto) {
    return this.scenarios.run(dto);
  }

  @Get("runs")
  @ApiOkResponse({ description: "Latest scenario runs (newest first)" })
  async list(
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.scenarios.list(Math.min(Math.max(limit, 1), 100));
  }
}
