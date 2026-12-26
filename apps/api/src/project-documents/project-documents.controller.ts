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
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { Readable } from "stream";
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

  @Get(":id/download")
  @RequireEmployee()
  download(@Param("id", ParseUUIDPipe) id: string) {
    return this.streamFile(id, true);
  }

  @Get(":id/file")
  @RequireEmployee()
  preview(@Param("id", ParseUUIDPipe) id: string) {
    return this.streamFile(id, false);
  }

  private async streamFile(id: string, download: boolean) {
    const file = await this.projectDocumentsService.download(id);
    const stream =
      file.body instanceof Readable
        ? file.body
        : Readable.fromWeb(file.body as never);
    const fallback = file.filename.replace(/[^\x20-\x7E]+/g, "_").replace(/"/g, "");
    const dispositionType = download ? "attachment" : "inline";
    return new StreamableFile(stream, {
      type: file.contentType,
      length: file.contentLength,
      disposition: `${dispositionType}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    });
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
