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
  CreateDepartmentDto,
  QueryDepartmentDto,
  UpdateDepartmentDto,
} from "./departments.dto";
import { DepartmentsService } from "./departments.service";

@Controller("departments")
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  @RequireEmployee()
  create(@Body() dto: CreateDepartmentDto) {
    return this.departmentsService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryDepartmentDto) {
    return this.departmentsService.findAll(query);
  }

  @Get(":id/employees")
  findEmployees(@Param("id", ParseUUIDPipe) id: string) {
    return this.departmentsService.findEmployees(id);
  }

  @Get(":id/projects")
  findProjects(@Param("id", ParseUUIDPipe) id: string) {
    return this.departmentsService.findProjects(id);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.departmentsService.findOne(id);
  }

  @Patch(":id")
  @RequireEmployee()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.departmentsService.update(id, dto);
  }

  @Delete(":id")
  @RequireEmployee()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.departmentsService.remove(id);
  }
}
