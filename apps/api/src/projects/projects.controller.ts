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
import { Employee } from "@app/database";
import { CurrentEmployee, ProjectOwner, RequireEmployee } from "../auth";
import {
  AddProjectDepartmentDto,
  AddProjectEmployeeDto,
  CreateProjectDto,
  QueryProjectDto,
  UpdateProjectDto,
  UpdateProjectOwnerDto,
} from "./projects.dto";
import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @RequireEmployee()
  create(@Body() dto: CreateProjectDto, @CurrentEmployee() employee: Employee) {
    return this.projectsService.create(dto, employee);
  }

  @Get()
  findAll(@Query() query: QueryProjectDto) {
    return this.projectsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectsService.findOne(id);
  }

  @Patch(":id/owner")
  @ProjectOwner()
  changeOwner(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectOwnerDto,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.changeOwner(id, dto, employee);
  }

  @Post(":id/employees")
  @ProjectOwner()
  addEmployee(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AddProjectEmployeeDto,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.addEmployee(id, dto, employee);
  }

  @Delete(":id/employees/:employeeId")
  @ProjectOwner()
  removeEmployee(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("employeeId", ParseUUIDPipe) employeeId: string,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.removeEmployee(id, employeeId, employee);
  }

  @Post(":id/departments")
  @ProjectOwner()
  addDepartment(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AddProjectDepartmentDto,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.addDepartment(id, dto, employee);
  }

  @Delete(":id/departments/:departmentId")
  @ProjectOwner()
  removeDepartment(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("departmentId", ParseUUIDPipe) departmentId: string,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.removeDepartment(id, departmentId, employee);
  }

  @Patch(":id")
  @ProjectOwner()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectsService.update(id, dto, employee);
  }

  @Delete(":id")
  @ProjectOwner()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectsService.remove(id);
  }
}
