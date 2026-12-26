import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Employee,
  Project,
  ProjectEmployeeAssignment,
  ProjectEmployeeAssignmentRole,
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
  toEmployeeSummary,
  toProjectSummary,
} from "@app/core";
import {
  CreateProjectEmployeeAssignmentDto,
  QueryProjectEmployeeAssignmentDto,
  UpdateProjectEmployeeAssignmentDto,
} from "./project-employee-assignments.dto";

@Injectable()
export class ProjectEmployeeAssignmentsService {
  constructor(
    @InjectRepository(ProjectEmployeeAssignment)
    private readonly assignments: Repository<ProjectEmployeeAssignment>,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  async create(dto: CreateProjectEmployeeAssignmentDto) {
    await Promise.all([
      ensureExists(this.projects, dto.projectId, "Project not found"),
      ensureExists(this.employees, dto.employeeId, "Employee not found"),
    ]);
    try {
      const assignment = await this.assignments.save(
        this.assignments.create({
          projectId: dto.projectId,
          employeeId: dto.employeeId,
          role: dto.role ?? ProjectEmployeeAssignmentRole.MEMBER,
        }),
      );
      return this.findOne(assignment.id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Employee is already assigned to this project",
      );
    }
  }

  async findAll(query: QueryProjectEmployeeAssignmentDto) {
    const qb = this.assignments
      .createQueryBuilder("assignment")
      .leftJoinAndSelect("assignment.project", "project")
      .leftJoinAndSelect("assignment.employee", "employee")
      .leftJoinAndSelect("employee.user", "user")
      .orderBy("assignment.createdAt", "DESC");

    applyEq(qb, "assignment.project_id", "projectId", query.projectId);
    applyEq(qb, "assignment.employee_id", "employeeId", query.employeeId);
    applySearch(
      qb,
      query.search,
      "(employee.code ILIKE :search OR user.name ILIKE :search OR project.name ILIKE :search)",
    );
    return paginateQuery(qb, query, (assignment) => this.toItem(assignment));
  }

  async findOne(id: string) {
    const assignment = await findOneOrFail(
      this.assignments,
      {
        where: { id },
        relations: { project: true, employee: { user: true } },
      },
      "Project employee assignment not found",
    );
    return this.toItem(assignment);
  }

  async update(id: string, dto: UpdateProjectEmployeeAssignmentDto) {
    await this.getAssignment(id);
    await this.assignments.update(id, { role: dto.role });
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.getAssignment(id);
    await this.assignments.delete(id);
    return { id };
  }

  private toItem(assignment: ProjectEmployeeAssignment) {
    return {
      id: assignment.id,
      projectId: assignment.projectId,
      employeeId: assignment.employeeId,
      role: assignment.role,
      createdAt: assignment.createdAt,
      project: assignment.project ? toProjectSummary(assignment.project) : null,
      employee: assignment.employee
        ? toEmployeeSummary(assignment.employee)
        : null,
    };
  }

  private getAssignment(id: string) {
    return findByIdOrFail(
      this.assignments,
      id,
      "Project employee assignment not found",
    );
  }
}
