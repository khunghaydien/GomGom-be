import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  DatabaseService,
  Department,
  Employee,
  Project,
  ProjectDepartmentAssignment,
  ProjectDocument,
  ProjectEmployeeAssignment,
  ProjectEmployeeAssignmentRole,
  ProjectStatus,
} from "@app/database";
import { In, Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applyEq,
  applySearch,
  paginateQuery,
  ensureExists,
  findByIdOrFail,
  toDepartmentSummary,
  toEmployeeSummary,
} from "@app/core";
import { StorageService } from "../storage";
import {
  AddProjectDepartmentDto,
  AddProjectEmployeeDto,
  CreateProjectDto,
  QueryProjectDto,
  UpdateProjectDto,
  UpdateProjectOwnerDto,
} from "./projects.dto";

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departments: Repository<Department>,
    @InjectRepository(ProjectEmployeeAssignment)
    private readonly employeeAssignments: Repository<ProjectEmployeeAssignment>,
    @InjectRepository(ProjectDepartmentAssignment)
    private readonly departmentAssignments: Repository<ProjectDepartmentAssignment>,
    @InjectRepository(ProjectDocument)
    private readonly documents: Repository<ProjectDocument>,
    private readonly storage: StorageService,
    private readonly database: DatabaseService,
  ) {}

  async create(dto: CreateProjectDto, employee: Employee) {
    if (dto.departmentId) {
      await ensureExists(
        this.departments,
        dto.departmentId,
        "Department not found",
      );
    }

    const memberIds = [
      ...new Set((dto.memberIds ?? []).filter((id) => id !== employee.id)),
    ];
    if (memberIds.length) {
      const members = await this.employees.find({
        where: { id: In(memberIds) },
        select: { id: true },
      });
      if (members.length !== memberIds.length) {
        throw new NotFoundException("Employee not found");
      }
    }

    try {
      const projectId = await this.database.dataSource.transaction(
        async (manager) => {
          const project = await manager.save(
            manager.create(Project, {
              code: dto.code,
              name: dto.name,
              status: dto.status ?? ProjectStatus.DRAFT,
              createdById: employee.id,
              ownerId: employee.id,
              updatedById: employee.id,
            }),
          );

          await manager.save(
            manager.create(ProjectEmployeeAssignment, {
              projectId: project.id,
              employeeId: employee.id,
              role: ProjectEmployeeAssignmentRole.OWNER,
            }),
          );

          if (memberIds.length) {
            await manager.save(
              memberIds.map((memberId) =>
                manager.create(ProjectEmployeeAssignment, {
                  projectId: project.id,
                  employeeId: memberId,
                  role: ProjectEmployeeAssignmentRole.MEMBER,
                }),
              ),
            );
          }

          if (dto.departmentId) {
            await manager.save(
              manager.create(ProjectDepartmentAssignment, {
                projectId: project.id,
                departmentId: dto.departmentId,
              }),
            );
          }

          return project.id;
        },
      );
      return this.findOne(projectId);
    } catch (error) {
      rethrowUniqueConflict(error, "Project code already exists");
    }
  }

  async findAll(query: QueryProjectDto) {
    const qb = this.projects
      .createQueryBuilder("project")
      .orderBy("project.updatedAt", "DESC")
      .addOrderBy("project.createdAt", "DESC");
    applySearch(
      qb,
      query.search,
      "(project.code ILIKE :search OR project.name ILIKE :search)",
    );
    applyEq(qb, "project.status", "status", query.status);
    applyEq(qb, "project.owner_id", "ownerId", query.ownerId);
    if (query.employeeId) {
      qb.andWhere(
        `EXISTS (
          SELECT 1 FROM project_employee_assignments employee_assignment
          WHERE employee_assignment.project_id = project.id
            AND employee_assignment.employee_id = :employeeId
        )`,
        { employeeId: query.employeeId },
      );
    }
    if (query.departmentId) {
      qb.andWhere(
        `EXISTS (
          SELECT 1 FROM project_department_assignments department_assignment
          WHERE department_assignment.project_id = project.id
            AND department_assignment.department_id = :departmentId
        )`,
        { departmentId: query.departmentId },
      );
    }

    const page = await paginateQuery(qb, query);
    return {
      ...page,
      items: await this.attachListRelations(page.items),
    };
  }

  async findOne(id: string) {
    const project = await this.getProject(id);
    const [people, employees, departments, documents] = await Promise.all([
      this.loadEmployeeMap([
        project.createdById,
        project.ownerId,
        project.updatedById,
      ]),
      this.listEmployees(id),
      this.listDepartments(id),
      this.listDocuments(id),
    ]);

    return {
      ...project,
      createdBy: people.get(project.createdById) ?? null,
      owner: people.get(project.ownerId) ?? null,
      updatedBy: project.updatedById
        ? (people.get(project.updatedById) ?? null)
        : null,
      employees,
      departments,
      documents,
    };
  }

  async update(id: string, dto: UpdateProjectDto, employee: Employee) {
    const project = await this.getProject(id);
    if (dto.code !== undefined) project.code = dto.code;
    if (dto.name !== undefined) project.name = dto.name;
    if (dto.status !== undefined) project.status = dto.status;
    project.updatedById = employee.id;

    try {
      await this.projects.save(project);
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(error, "Project code already exists");
    }
  }

  async changeOwner(
    id: string,
    dto: UpdateProjectOwnerDto,
    employee: Employee,
  ) {
    await this.getProject(id);
    await ensureExists(this.employees, dto.ownerId, "Employee not found");
    await this.projects.update(id, {
      ownerId: dto.ownerId,
      updatedById: employee.id,
    });
    return this.findOne(id);
  }

  async addEmployee(
    id: string,
    dto: AddProjectEmployeeDto,
    employee: Employee,
  ) {
    await this.getProject(id);
    await ensureExists(this.employees, dto.employeeId, "Employee not found");
    try {
      await this.employeeAssignments.save(
        this.employeeAssignments.create({
          projectId: id,
          employeeId: dto.employeeId,
          role: dto.role ?? ProjectEmployeeAssignmentRole.MEMBER,
        }),
      );
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Employee is already assigned to this project",
      );
    }
    await this.touch(id, employee.id);
    return this.findOne(id);
  }

  async removeEmployee(id: string, employeeId: string, employee: Employee) {
    await this.getProject(id);
    const assignment = await this.employeeAssignments.findOneBy({
      projectId: id,
      employeeId,
    });
    if (!assignment) {
      throw new NotFoundException("Employee is not assigned to this project");
    }
    await this.employeeAssignments.delete(assignment.id);
    await this.touch(id, employee.id);
    return this.findOne(id);
  }

  async addDepartment(
    id: string,
    dto: AddProjectDepartmentDto,
    employee: Employee,
  ) {
    await this.getProject(id);
    await ensureExists(
      this.departments,
      dto.departmentId,
      "Department not found",
    );
    try {
      await this.departmentAssignments.save(
        this.departmentAssignments.create({
          projectId: id,
          departmentId: dto.departmentId,
        }),
      );
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Department is already assigned to this project",
      );
    }
    await this.touch(id, employee.id);
    return this.findOne(id);
  }

  async removeDepartment(id: string, departmentId: string, employee: Employee) {
    await this.getProject(id);
    const assignment = await this.departmentAssignments.findOneBy({
      projectId: id,
      departmentId,
    });
    if (!assignment) {
      throw new NotFoundException("Department is not assigned to this project");
    }
    await this.departmentAssignments.delete(assignment.id);
    await this.touch(id, employee.id);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.getProject(id);
    const documents = await this.documents.find({
      where: { projectId: id },
      select: { id: true, fileUrl: true },
    });
    await Promise.all(
      documents.map((document) => this.storage.deleteByUrl(document.fileUrl)),
    );
    await this.projects.delete(id);
    return { id };
  }

  private getProject(id: string) {
    return findByIdOrFail(this.projects, id, "Project not found");
  }

  private async attachListRelations(projects: Project[]) {
    if (!projects.length) {
      return [];
    }

    const projectIds = projects.map((project) => project.id);
    const [people, employeeAssignments, departmentAssignments] =
      await Promise.all([
        this.loadEmployeeMap(
          projects.flatMap((project) => [
            project.createdById,
            project.ownerId,
            project.updatedById,
          ]),
        ),
        this.employeeAssignments.find({
          where: { projectId: In(projectIds) },
          relations: { employee: { user: true } },
        }),
        this.departmentAssignments.find({
          where: { projectId: In(projectIds) },
          relations: { department: true },
        }),
      ]);

    const employeesByProject = new Map<
      string,
      Array<{
        assignmentId: string;
        role: ProjectEmployeeAssignmentRole;
        employee: ReturnType<typeof toEmployeeSummary> | null;
      }>
    >();
    for (const assignment of employeeAssignments) {
      const current = employeesByProject.get(assignment.projectId) ?? [];
      current.push({
        assignmentId: assignment.id,
        role: assignment.role,
        employee: assignment.employee
          ? toEmployeeSummary(assignment.employee)
          : null,
      });
      employeesByProject.set(assignment.projectId, current);
    }

    const departmentsByProject = new Map<
      string,
      Array<{
        assignmentId: string;
        department: ReturnType<typeof toDepartmentSummary> | null;
      }>
    >();
    for (const assignment of departmentAssignments) {
      const current = departmentsByProject.get(assignment.projectId) ?? [];
      current.push({
        assignmentId: assignment.id,
        department: assignment.department
          ? toDepartmentSummary(assignment.department)
          : null,
      });
      departmentsByProject.set(assignment.projectId, current);
    }

    return projects.map((project) => ({
      ...project,
      createdBy: people.get(project.createdById) ?? null,
      owner: people.get(project.ownerId) ?? null,
      updatedBy: project.updatedById
        ? (people.get(project.updatedById) ?? null)
        : null,
      employees: employeesByProject.get(project.id) ?? [],
      departments: departmentsByProject.get(project.id) ?? [],
    }));
  }

  private async listEmployees(projectId: string) {
    const assignments = await this.employeeAssignments.find({
      where: { projectId },
      relations: { employee: { user: true } },
    });
    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      role: assignment.role,
      employee: toEmployeeSummary(assignment.employee),
    }));
  }

  private async listDocuments(projectId: string) {
    const documents = await this.documents.find({
      where: { projectId },
      relations: { uploadedBy: { user: true } },
      order: { updatedAt: "DESC", uploadedAt: "DESC" },
    });
    return documents.map((document) => ({
      id: document.id,
      name: document.name,
      fileUrl: document.fileUrl,
      uploadedById: document.uploadedById,
      uploadedAt: document.uploadedAt,
      updatedAt: document.updatedAt,
      uploadedBy: document.uploadedBy
        ? toEmployeeSummary(document.uploadedBy)
        : null,
    }));
  }

  private async listDepartments(projectId: string) {
    const assignments = await this.departmentAssignments.find({
      where: { projectId },
      relations: { department: true },
    });
    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      department: assignment.department
        ? toDepartmentSummary(assignment.department)
        : null,
    }));
  }

  private async loadEmployeeMap(ids: Array<string | null>) {
    const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
    const map = new Map<string, ReturnType<typeof toEmployeeSummary>>();
    if (!unique.length) {
      return map;
    }
    const employees = await this.employees.find({
      where: { id: In(unique) },
      relations: { user: true },
    });
    for (const employee of employees) {
      map.set(employee.id, toEmployeeSummary(employee));
    }
    return map;
  }

  private touch(id: string, employeeId: string) {
    return this.projects.update(id, { updatedById: employeeId });
  }
}
