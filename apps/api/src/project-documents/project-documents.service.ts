import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Employee, Project, ProjectDocument } from "@app/database";
import { randomUUID } from "crypto";
import { extname } from "path";
import { Repository } from "typeorm";
import {
  applyEq,
  applySearch,
  paginateQuery,
  findByIdOrFail,
  findOneOrFail,
  toEmployeeSummary,
  toProjectSummary,
  UploadFile,
} from "@app/core";
import { StorageService } from "../storage";
import {
  CreateProjectDocumentDto,
  QueryProjectDocumentDto,
  UpdateProjectDocumentDto,
} from "./project-documents.dto";

@Injectable()
export class ProjectDocumentsService {
  constructor(
    @InjectRepository(ProjectDocument)
    private readonly documents: Repository<ProjectDocument>,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    private readonly storage: StorageService,
  ) {}

  async create(
    dto: CreateProjectDocumentDto,
    file: UploadFile | undefined,
    employee: Employee,
  ) {
    const upload = file?.buffer?.length ? file : undefined;
    const link = dto.fileUrl?.trim();
    if (!upload && !link) {
      throw new BadRequestException("File or link is required");
    }
    if (upload && link) {
      throw new BadRequestException("Provide either file or link");
    }

    const project = await this.projects.findOne({
      where: { id: dto.projectId },
      select: { id: true, ownerId: true },
    });
    if (!project) {
      throw new NotFoundException("Project not found");
    }
    if (project.ownerId !== employee.id) {
      throw new ForbiddenException(
        "Only project owner can modify this project",
      );
    }

    const fileUrl = upload
      ? await this.uploadFile(dto.projectId, upload)
      : this.normalizeLink(link!);

    try {
      const document = await this.documents.save(
        this.documents.create({
          projectId: dto.projectId,
          uploadedById: employee.id,
          name: this.resolveName(
            dto.name,
            upload?.originalname ?? this.nameFromLink(fileUrl),
          ),
          fileUrl,
        }),
      );
      return this.findOne(document.id);
    } catch (error) {
      if (upload) {
        await this.storage.deleteByUrl(fileUrl);
      }
      throw error;
    }
  }

  async findAll(query: QueryProjectDocumentDto) {
    const qb = this.documents
      .createQueryBuilder("document")
      .leftJoinAndSelect("document.project", "project")
      .leftJoinAndSelect("document.uploadedBy", "uploadedBy")
      .leftJoinAndSelect("uploadedBy.user", "user")
      .orderBy("document.updatedAt", "DESC")
      .addOrderBy("document.uploadedAt", "DESC");

    applyEq(qb, "document.project_id", "projectId", query.projectId);
    applyEq(qb, "document.uploaded_by", "uploadedById", query.uploadedById);
    applySearch(
      qb,
      query.search,
      "(document.name ILIKE :search OR project.name ILIKE :search OR uploadedBy.code ILIKE :search OR user.name ILIKE :search)",
    );
    return paginateQuery(qb, query, (document) => this.toItem(document));
  }

  async findOne(id: string) {
    const document = await findOneOrFail(
      this.documents,
      {
        where: { id },
        relations: { project: true, uploadedBy: { user: true } },
      },
      "Project document not found",
    );
    return this.toItem(document);
  }

  async update(
    id: string,
    dto: UpdateProjectDocumentDto,
    file: UploadFile | undefined,
  ) {
    const upload = file?.buffer?.length ? file : undefined;
    const link = dto.fileUrl?.trim();
    if (dto.name === undefined && !upload && !link) {
      throw new BadRequestException("Name, file or link is required");
    }
    if (upload && link) {
      throw new BadRequestException("Provide either file or link");
    }

    const document = await this.getDocument(id);

    const previousUrl = document.fileUrl;
    let nextUrl: string | undefined;
    if (upload) {
      nextUrl = await this.uploadFile(document.projectId, upload);
      document.fileUrl = nextUrl;
    } else if (link) {
      nextUrl = this.normalizeLink(link);
      document.fileUrl = nextUrl;
    }
    if (dto.name !== undefined) {
      document.name = dto.name;
    }

    try {
      await this.documents.save(document);
    } catch (error) {
      if (nextUrl) {
        await this.storage.deleteByUrl(nextUrl);
      }
      throw error;
    }

    if (nextUrl && nextUrl !== previousUrl) {
      await this.storage.deleteByUrl(previousUrl);
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    const document = await this.getDocument(id);
    await this.storage.deleteByUrl(document.fileUrl);
    await this.documents.delete(id);
    return { id };
  }

  async download(id: string) {
    const document = await this.getDocument(id);
    const stored = await this.storage.getObject(document.fileUrl);
    if (stored) {
      return {
        filename: this.downloadFilename(document.name, document.fileUrl),
        contentType: stored.contentType,
        contentLength: stored.contentLength,
        body: stored.body,
      };
    }

    const response = await fetch(document.fileUrl);
    if (!response.ok || !response.body) {
      throw new NotFoundException("File not found");
    }

    return {
      filename: this.downloadFilename(document.name, document.fileUrl),
      contentType:
        response.headers.get("content-type") || "application/octet-stream",
      contentLength: Number(response.headers.get("content-length")) || undefined,
      body: response.body,
    };
  }

  private toItem(document: ProjectDocument) {
    return {
      id: document.id,
      projectId: document.projectId,
      uploadedById: document.uploadedById,
      name: document.name,
      fileUrl: document.fileUrl,
      uploadedAt: document.uploadedAt,
      updatedAt: document.updatedAt,
      project: document.project ? toProjectSummary(document.project) : null,
      uploadedBy: document.uploadedBy
        ? toEmployeeSummary(document.uploadedBy)
        : null,
    };
  }

  private uploadFile(projectId: string, file: UploadFile) {
    const ext = extname(file.originalname).toLowerCase();
    return this.storage.upload({
      key: `projects/${projectId}/${randomUUID()}${ext}`,
      body: file.buffer,
      contentType: file.mimetype || "application/octet-stream",
    });
  }

  private resolveName(name: string | undefined, fallback: string) {
    const value = (name ?? fallback).trim();
    if (!value) {
      throw new BadRequestException("Name is required");
    }
    return value.slice(0, 200);
  }

  private normalizeLink(value: string) {
    try {
      const url = new URL(value);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("invalid");
      }
      return url.toString();
    } catch {
      throw new BadRequestException("Link không hợp lệ");
    }
  }

  private downloadFilename(name: string, fileUrl: string) {
    let extension = "";
    try {
      extension = extname(new URL(fileUrl).pathname).toLowerCase();
    } catch {
      extension = "";
    }
    const safeName = name.replace(/[\\/:*?"<>|]+/g, "_").trim() || "tai-lieu";
    if (extension && !safeName.toLowerCase().endsWith(extension)) {
      return `${safeName}${extension}`;
    }
    return safeName;
  }

  private nameFromLink(value: string) {
    try {
      const url = new URL(value);
      const last = url.pathname.split("/").filter(Boolean).at(-1);
      return decodeURIComponent(last || url.hostname);
    } catch {
      return value;
    }
  }

  private getDocument(id: string) {
    return findByIdOrFail(this.documents, id, "Project document not found");
  }
}
