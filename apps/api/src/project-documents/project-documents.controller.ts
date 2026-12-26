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
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { fileInterceptor, UploadFile } from "@app/core";
import { Employee } from "@app/database";
import { CurrentEmployee, ProjectOwner, RequireEmployee } from "../auth";
import {
  CreateProjectDocumentDto,
  QueryProjectDocumentDto,
  UpdateProjectDocumentDto,
} from "./project-documents.dto";
import { ProjectDocumentsService } from "./project-documents.service";

@Controller("project-documents")
export class ProjectDocumentsController {
  constructor(
    private readonly projectDocumentsService: ProjectDocumentsService,
  ) {}

  @Post()
  @RequireEmployee()
  @UseInterceptors(fileInterceptor)
  create(
    @Body() dto: CreateProjectDocumentDto,
    @UploadedFile() file: UploadFile | undefined,
    @CurrentEmployee() employee: Employee,
  ) {
    return this.projectDocumentsService.create(dto, file, employee);
  }

  @Get()
  findAll(@Query() query: QueryProjectDocumentDto) {
    return this.projectDocumentsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectDocumentsService.findOne(id);
  }

  @Patch(":id")
  @ProjectOwner()
  @UseInterceptors(fileInterceptor)
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDocumentDto,
    @UploadedFile() file: UploadFile | undefined,
  ) {
    return this.projectDocumentsService.update(id, dto, file);
  }

  @Delete(":id")
  @ProjectOwner()
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectDocumentsService.remove(id);
  }
}
