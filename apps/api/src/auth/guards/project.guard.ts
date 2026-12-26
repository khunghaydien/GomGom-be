import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Employee,
  Project,
  ProjectDepartmentAssignment,
  ProjectDocument,
  ProjectEmployeeAssignment,
} from "@app/database";
import { Request } from "express";
import { Repository } from "typeorm";
import { PROJECT_OWNER_KEY } from "../decorators";

@Injectable()
export class ProjectGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(ProjectEmployeeAssignment)
    private readonly employeeAssignments: Repository<ProjectEmployeeAssignment>,
    @InjectRepository(ProjectDepartmentAssignment)
    private readonly departmentAssignments: Repository<ProjectDepartmentAssignment>,
    @InjectRepository(ProjectDocument)
    private readonly documents: Repository<ProjectDocument>,
  ) {}

  async canActivate(context: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<boolean>(
      PROJECT_OWNER_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { employee?: Employee }>();
    if (!request.employee) {
      throw new ForbiddenException("Employee profile required");
    }

    const projectId = await this.resolveProjectId(context, request);
    const project = await this.projects.findOne({
      where: { id: projectId },
      select: { id: true, ownerId: true },
    });
    if (!project) {
      throw new NotFoundException("Project not found");
    }
    if (project.ownerId !== request.employee.id) {
      throw new ForbiddenException(
        "Only project owner can modify this project",
      );
    }
    return true;
  }

  private async resolveProjectId(context: ExecutionContext, request: Request) {
    const controller = context.getClass().name;
    const id = typeof request.params.id === "string" ? request.params.id : "";

    if (controller === "ProjectsController") {
      return id;
    }

    if (request.method === "POST") {
      const bodyProjectId = (
        request.body as { projectId?: unknown } | undefined
      )?.projectId;
      if (typeof bodyProjectId === "string" && bodyProjectId) {
        return bodyProjectId;
      }
    }

    if (controller === "ProjectEmployeeAssignmentsController") {
      return this.projectIdFrom(
        this.employeeAssignments,
        id,
        "Project employee assignment not found",
      );
    }
    if (controller === "ProjectDepartmentAssignmentsController") {
      return this.projectIdFrom(
        this.departmentAssignments,
        id,
        "Project department assignment not found",
      );
    }

    return this.projectIdFrom(this.documents, id, "Project document not found");
  }

  private async projectIdFrom(
    repo: Repository<{ id: string; projectId: string }>,
    id: string,
    message: string,
  ) {
    const row = await repo.findOne({
      where: { id },
      select: { id: true, projectId: true },
    });
    if (!row) {
      throw new NotFoundException(message);
    }
    return row.projectId;
  }
}
