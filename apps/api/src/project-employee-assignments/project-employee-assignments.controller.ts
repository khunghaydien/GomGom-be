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
import { ProjectOwner } from "../auth";
import {
  CreateProjectEmployeeAssignmentDto,
  QueryProjectEmployeeAssignmentDto,
  UpdateProjectEmployeeAssignmentDto,
} from "./project-employee-assignments.dto";
import { ProjectEmployeeAssignmentsService } from "./project-employee-assignments.service";

@Controller("project-employee-assignments")
export class ProjectEmployeeAssignmentsController {
  constructor(
    private readonly projectEmployeeAssignmentsService: ProjectEmployeeAssignmentsService,
  ) {}

  @Post()
  @ProjectOwner()
  create(@Body() dto: CreateProjectEmployeeAssignmentDto) {
    return this.projectEmployeeAssignmentsService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryProjectEmployeeAssignmentDto) {
    return this.projectEmployeeAssignmentsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectEmployeeAssignmentsService.findOne(id);
  }

  @Patch(":id")
  @ProjectOwner()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectEmployeeAssignmentDto,
  ) {
    return this.projectEmployeeAssignmentsService.update(id, dto);
  }

  @Delete(":id")
  @ProjectOwner()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectEmployeeAssignmentsService.remove(id);
  }
}
