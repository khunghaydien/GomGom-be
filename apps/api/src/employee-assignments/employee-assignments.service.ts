import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  DatabaseService,
  Employee,
  EmployeeAssignment,
  Position,
} from "@app/database";
import { Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applyEq,
  paginateQuery,
  ensureExists,
  findByIdOrFail,
  findOneOrFail,
  toDepartmentSummary,
  toEmployeeSummary,
  toPositionSummary,
} from "@app/core";
import {
  CreateEmployeeAssignmentDto,
  QueryEmployeeAssignmentDto,
  UpdateEmployeeAssignmentDto,
} from "./employee-assignments.dto";

@Injectable()
export class EmployeeAssignmentsService {
  constructor(
    @InjectRepository(EmployeeAssignment)
    private readonly assignments: Repository<EmployeeAssignment>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    @InjectRepository(Position)
    private readonly positions: Repository<Position>,
    private readonly database: DatabaseService,
  ) {}

  async create(dto: CreateEmployeeAssignmentDto) {
    await Promise.all([
      ensureExists(this.employees, dto.employeeId, "Employee not found"),
      ensureExists(this.positions, dto.positionId, "Position not found"),
    ]);

    try {
      const id = await this.database.dataSource.transaction(async (manager) => {
        if (dto.isPrimary) {
          await manager.update(
            EmployeeAssignment,
            { employeeId: dto.employeeId, isPrimary: true },
            { isPrimary: false },
          );
        }

        const saved = await manager.save(
          manager.create(EmployeeAssignment, {
            employeeId: dto.employeeId,
            positionId: dto.positionId,
            isPrimary: dto.isPrimary ?? false,
          }),
        );
        return saved.id;
      });
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Employee is already assigned to this position",
      );
    }
  }

  async findAll(query: QueryEmployeeAssignmentDto) {
    const qb = this.assignments
      .createQueryBuilder("assignment")
      .leftJoinAndSelect("assignment.employee", "employee")
      .leftJoinAndSelect("employee.user", "user")
      .leftJoinAndSelect("assignment.position", "position")
      .leftJoinAndSelect("position.department", "department")
      .orderBy("assignment.createdAt", "DESC");

    applyEq(qb, "assignment.employee_id", "employeeId", query.employeeId);
    applyEq(qb, "assignment.position_id", "positionId", query.positionId);
    applyEq(qb, "assignment.is_primary", "isPrimary", query.isPrimary);
    return paginateQuery(qb, query, (assignment) => this.toItem(assignment));
  }

  async findOne(id: string) {
    const assignment = await findOneOrFail(
      this.assignments,
      {
        where: { id },
        relations: {
          employee: { user: true },
          position: { department: true },
        },
      },
      "Employee assignment not found",
    );
    return this.toItem(assignment);
  }

  async update(id: string, dto: UpdateEmployeeAssignmentDto) {
    if (dto.positionId === undefined && dto.isPrimary === undefined) {
      return this.findOne(id);
    }

    const assignment = await this.getAssignment(id);
    if (dto.positionId !== undefined) {
      await ensureExists(this.positions, dto.positionId, "Position not found");
    }

    try {
      await this.database.dataSource.transaction(async (manager) => {
        if (dto.isPrimary === true) {
          await manager.update(
            EmployeeAssignment,
            { employeeId: assignment.employeeId, isPrimary: true },
            { isPrimary: false },
          );
        }

        await manager.update(EmployeeAssignment, id, {
          ...(dto.positionId !== undefined
            ? { positionId: dto.positionId }
            : {}),
          ...(dto.isPrimary !== undefined ? { isPrimary: dto.isPrimary } : {}),
        });
      });
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Employee is already assigned to this position",
      );
    }
  }

  setPrimary(id: string) {
    return this.update(id, { isPrimary: true });
  }

  async remove(id: string) {
    await this.getAssignment(id);
    await this.assignments.delete(id);
    return { id };
  }

  private toItem(assignment: EmployeeAssignment) {
    return {
      id: assignment.id,
      employeeId: assignment.employeeId,
      positionId: assignment.positionId,
      isPrimary: assignment.isPrimary,
      createdAt: assignment.createdAt,
      updatedAt: assignment.updatedAt,
      employee: assignment.employee
        ? toEmployeeSummary(assignment.employee)
        : null,
      position: assignment.position
        ? {
            ...toPositionSummary(assignment.position),
            department: assignment.position.department
              ? toDepartmentSummary(assignment.position.department)
              : null,
          }
        : null,
    };
  }

  private getAssignment(id: string) {
    return findByIdOrFail(
      this.assignments,
      id,
      "Employee assignment not found",
    );
  }
}
