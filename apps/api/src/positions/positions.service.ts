import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Department, EmployeeAssignment, Position } from "@app/database";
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
  toEmployeeSummary,
} from "@app/core";
import {
  CreatePositionDto,
  QueryPositionDto,
  UpdatePositionDto,
} from "./positions.dto";

@Injectable()
export class PositionsService {
  constructor(
    @InjectRepository(Position)
    private readonly positions: Repository<Position>,
    @InjectRepository(Department)
    private readonly departments: Repository<Department>,
    @InjectRepository(EmployeeAssignment)
    private readonly assignments: Repository<EmployeeAssignment>,
  ) {}

  async create(dto: CreatePositionDto) {
    await ensureExists(
      this.departments,
      dto.departmentId,
      "Department not found",
    );
    try {
      const position = await this.positions.save(
        this.positions.create({
          departmentId: dto.departmentId,
          code: dto.code,
          name: dto.name,
        }),
      );
      return this.findOne(position.id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Position code already exists in this department",
      );
    }
  }

  async findAll(query: QueryPositionDto) {
    const qb = this.positions
      .createQueryBuilder("position")
      .leftJoinAndSelect("position.department", "department")
      .orderBy("position.createdAt", "DESC");

    applyEq(qb, "position.department_id", "departmentId", query.departmentId);
    applySearch(
      qb,
      query.search,
      "(position.code ILIKE :search OR position.name ILIKE :search)",
    );
    return paginateQuery(qb, query, (position) => this.toItem(position));
  }

  async findOne(id: string) {
    const position = await findOneOrFail(
      this.positions,
      { where: { id }, relations: { department: true } },
      "Position not found",
    );
    return this.toItem(position);
  }

  async findEmployees(id: string) {
    await this.getPosition(id);
    const assignments = await this.assignments.find({
      where: { positionId: id },
      relations: { employee: { user: true } },
    });

    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      isPrimary: assignment.isPrimary,
      employee: toEmployeeSummary(assignment.employee),
    }));
  }

  async update(id: string, dto: UpdatePositionDto) {
    const position = await this.getPosition(id);
    if (dto.departmentId !== undefined) {
      await ensureExists(
        this.departments,
        dto.departmentId,
        "Department not found",
      );
      position.departmentId = dto.departmentId;
    }
    if (dto.code !== undefined) position.code = dto.code;
    if (dto.name !== undefined) position.name = dto.name;

    try {
      await this.positions.save(position);
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(
        error,
        "Position code already exists in this department",
      );
    }
  }

  async remove(id: string) {
    await this.getPosition(id);
    if (await this.assignments.existsBy({ positionId: id })) {
      throw new ConflictException("Position is still assigned to employees");
    }
    await this.positions.delete(id);
    return { id };
  }

  private getPosition(id: string) {
    return findByIdOrFail(this.positions, id, "Position not found");
  }

  private toItem(position: Position) {
    return {
      id: position.id,
      departmentId: position.departmentId,
      code: position.code,
      name: position.name,
      createdAt: position.createdAt,
      updatedAt: position.updatedAt,
      department: position.department
        ? toDepartmentSummary(position.department)
        : null,
    };
  }
}
