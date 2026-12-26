import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Employee,
  EmployeeAssignment,
  Project,
  ProjectDocument,
  ProjectEmployeeAssignment,
  User,
} from "@app/database";
import { Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applySearch,
  paginateQuery,
  ensureExists,
  findByIdOrFail,
  findOneOrFail,
  toPublicUser,
  toPositionSummary,
  toDepartmentSummary,
} from "@app/core";
import {
  CreateEmployeeDto,
  QueryEmployeeDto,
  UpdateEmployeeDto,
} from "./employees.dto";

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(EmployeeAssignment)
    private readonly assignments: Repository<EmployeeAssignment>,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(ProjectEmployeeAssignment)
    private readonly projectEmployees: Repository<ProjectEmployeeAssignment>,
    @InjectRepository(ProjectDocument)
    private readonly projectDocuments: Repository<ProjectDocument>,
  ) {}

  async create(dto: CreateEmployeeDto) {
    await ensureExists(this.users, dto.userId, "User not found");
    if (await this.employees.existsBy({ userId: dto.userId })) {
      throw new ConflictException("User already has an employee profile");
    }

    try {
      const employee = await this.employees.save(
        this.employees.create({
          userId: dto.userId,
          code: dto.code,
        }),
      );
      return this.findOne(employee.id);
    } catch (error) {
      rethrowUniqueConflict(error, "Employee code already exists");
    }
  }

  async findAll(query: QueryEmployeeDto) {
    const qb = this.employees
      .createQueryBuilder("employee")
      .leftJoinAndSelect("employee.user", "user")
      .orderBy("employee.createdAt", "DESC");

    applySearch(
      qb,
      query.search,
      "(employee.code ILIKE :search OR user.name ILIKE :search OR user.email ILIKE :search)",
    );

    if (
      query.departmentId ||
      query.positionId ||
      query.isPrimary !== undefined
    ) {
      const conditions = ["assignment.employee_id = employee.id"];
      const params: Record<string, string | boolean> = {};
      if (query.positionId) {
        conditions.push("assignment.position_id = :positionId");
        params.positionId = query.positionId;
      }
      if (query.isPrimary !== undefined) {
        conditions.push("assignment.is_primary = :isPrimary");
        params.isPrimary = query.isPrimary;
      }
      if (query.departmentId) {
        conditions.push("position.department_id = :departmentId");
        params.departmentId = query.departmentId;
      }

      const joinDepartment = query.departmentId
        ? "INNER JOIN positions position ON position.id = assignment.position_id"
        : "";

      qb.andWhere(
        `EXISTS (
          SELECT 1 FROM employee_assignments assignment
          ${joinDepartment}
          WHERE ${conditions.join(" AND ")}
        )`,
        params,
      );
    }

    return paginateQuery(qb, query, (employee) => this.toListItem(employee));
  }

  async findOne(id: string) {
    const employee = await findOneOrFail(
      this.employees,
      { where: { id }, relations: { user: true } },
      "Employee not found",
    );

    return {
      ...this.toListItem(employee),
      assignments: await this.loadAssignments(employee.id),
    };
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    await this.getEmployee(id);
    if (dto.code !== undefined) {
      try {
        await this.employees.update(id, { code: dto.code });
      } catch (error) {
        rethrowUniqueConflict(error, "Employee code already exists");
      }
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.getEmployee(id);
    const [assigned, inProject, ownsProject, uploadedDocument] =
      await Promise.all([
        this.assignments.existsBy({ employeeId: id }),
        this.projectEmployees.existsBy({ employeeId: id }),
        this.projects.existsBy([
          { createdById: id },
          { ownerId: id },
          { updatedById: id },
        ]),
        this.projectDocuments.existsBy({ uploadedById: id }),
      ]);
    if (assigned || inProject || ownsProject || uploadedDocument) {
      throw new ConflictException("Employee is still referenced");
    }
    await this.employees.delete(id);
    return { id };
  }

  private getEmployee(id: string) {
    return findByIdOrFail(this.employees, id, "Employee not found");
  }

  private toListItem(employee: Employee) {
    return {
      id: employee.id,
      code: employee.code,
      userId: employee.userId,
      user: employee.user ? toPublicUser(employee.user) : null,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    };
  }

  private async loadAssignments(employeeId: string) {
    const assignments = await this.assignments.find({
      where: { employeeId },
      relations: { position: { department: true } },
    });

    return assignments.map((assignment) => ({
      id: assignment.id,
      isPrimary: assignment.isPrimary,
      position: toPositionSummary(assignment.position),
      department: assignment.position.department
        ? toDepartmentSummary(assignment.position.department)
        : null,
    }));
  }
}
