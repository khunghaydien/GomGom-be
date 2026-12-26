import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Department,
  Project,
  ProjectDepartmentAssignment,
} from "@app/database";
import { Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applyEq,
  applySearch,
  paginateQuery,
  ensureExists,
  findByIdOrFail,
  findOneOrFail,
  toDepartmentSummary,
  toProjectSummary,
} from "@app/core";
import {
  CreateProjectDepartmentAssignmentDto,
  QueryProjectDepartmentAssignmentDto,
} from "./project-department-assignments.dto";

@Injectable()
export class ProjectDepartmentAssignmentsService {
  constructor(
    @InjectRepository(ProjectDepartmentAssignment)
    private readonly assignments: Repository<ProjectDepartmentAssignment>,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(Department)
    private readonly departments: Repository<Department>,
  ) {}

  async create(dto: CreateProjectDepartmentAssignmentDto) {
    await Promise.all([
      ensureExists(this.projects, dto.projectId, "Project not found"),
      ensureExists(this.departments, dto.departmentId, "Department not found"),
    ]);
    try {
      const assignment = await this.assignments.save(
        this.assignments.create({
          projectId: dto.projectId,
          departmentId: dto.departmentId,
        }),
      );
      return this.findOne(assignment.id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Department is already assigned to this project",
      );
    }
  }

  async findAll(query: QueryProjectDepartmentAssignmentDto) {
    const qb = this.assignments
      .createQueryBuilder("assignment")
      .leftJoinAndSelect("assignment.project", "project")
      .leftJoinAndSelect("assignment.department", "department")
      .orderBy("assignment.createdAt", "DESC");

    applyEq(qb, "assignment.project_id", "projectId", query.projectId);
    applyEq(qb, "assignment.department_id", "departmentId", query.departmentId);
    applySearch(
      qb,
      query.search,
      "(project.name ILIKE :search OR department.name ILIKE :search OR department.code ILIKE :search)",
    );
    return paginateQuery(qb, query, (assignment) => this.toItem(assignment));
  }

  async findOne(id: string) {
    const assignment = await findOneOrFail(
      this.assignments,
      {
        where: { id },
        relations: { project: true, department: true },
      },
      "Project department assignment not found",
    );
    return this.toItem(assignment);
  }

  async remove(id: string) {
    await this.getAssignment(id);
    await this.assignments.delete(id);
    return { id };
  }

  private toItem(assignment: ProjectDepartmentAssignment) {
    return {
      id: assignment.id,
      projectId: assignment.projectId,
      departmentId: assignment.departmentId,
      createdAt: assignment.createdAt,
      project: assignment.project ? toProjectSummary(assignment.project) : null,
      department: assignment.department
        ? toDepartmentSummary(assignment.department)
        : null,
    };
  }

  private getAssignment(id: string) {
    return findByIdOrFail(
      this.assignments,
      id,
      "Project department assignment not found",
    );
  }
}
