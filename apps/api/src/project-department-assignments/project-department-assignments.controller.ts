import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from "@nestjs/common";
import { ProjectOwner } from "../auth";
import {
  CreateProjectDepartmentAssignmentDto,
  QueryProjectDepartmentAssignmentDto,
} from "./project-department-assignments.dto";
import { ProjectDepartmentAssignmentsService } from "./project-department-assignments.service";

@Controller("project-department-assignments")
export class ProjectDepartmentAssignmentsController {
  constructor(
    private readonly projectDepartmentAssignmentsService: ProjectDepartmentAssignmentsService,
  ) {}

  @Post()
  @ProjectOwner()
  create(@Body() dto: CreateProjectDepartmentAssignmentDto) {
    return this.projectDepartmentAssignmentsService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryProjectDepartmentAssignmentDto) {
    return this.projectDepartmentAssignmentsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectDepartmentAssignmentsService.findOne(id);
  }

  @Delete(":id")
  @ProjectOwner()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectDepartmentAssignmentsService.remove(id);
  }
}
