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
  CreateEmployeeAssignmentDto,
  QueryEmployeeAssignmentDto,
  UpdateEmployeeAssignmentDto,
} from "./employee-assignments.dto";
import { EmployeeAssignmentsService } from "./employee-assignments.service";

@Controller("employee-assignments")
export class EmployeeAssignmentsController {
  constructor(
    private readonly employeeAssignmentsService: EmployeeAssignmentsService,
  ) {}

  @Post()
  @RequireEmployee()
  create(@Body() dto: CreateEmployeeAssignmentDto) {
    return this.employeeAssignmentsService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryEmployeeAssignmentDto) {
    return this.employeeAssignmentsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.employeeAssignmentsService.findOne(id);
  }

  @Patch(":id/primary")
  @RequireEmployee()
  setPrimary(@Param("id", ParseUUIDPipe) id: string) {
    return this.employeeAssignmentsService.setPrimary(id);
  }

  @Patch(":id")
  @RequireEmployee()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmployeeAssignmentDto,
  ) {
    return this.employeeAssignmentsService.update(id, dto);
  }

  @Delete(":id")
  @RequireEmployee()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.employeeAssignmentsService.remove(id);
  }
}
