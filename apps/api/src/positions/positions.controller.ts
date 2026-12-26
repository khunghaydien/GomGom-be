import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { RequireEmployee } from "../auth";
import {
  CreatePositionDto,
  QueryPositionDto,
  UpdatePositionDto,
} from "./positions.dto";
import { PositionsService } from "./positions.service";

@Controller("positions")
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  @Post()
  @RequireEmployee()
  create(@Body() dto: CreatePositionDto) {
    return this.positionsService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryPositionDto) {
    return this.positionsService.findAll(query);
  }

  @Get(":id/employees")
  findEmployees(@Param("id", ParseUUIDPipe) id: string) {
    return this.positionsService.findEmployees(id);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.positionsService.findOne(id);
  }

  @Patch(":id")
  @RequireEmployee()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdatePositionDto,
  ) {
    return this.positionsService.update(id, dto);
  }

  @Delete(":id")
  @RequireEmployee()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.positionsService.remove(id);
  }
}
