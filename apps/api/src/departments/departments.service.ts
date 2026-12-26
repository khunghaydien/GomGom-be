import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Department,
  EmployeeAssignment,
  Position,
  ProjectDepartmentAssignment,
} from "@app/database";
import { In, Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applySearch,
  paginateQuery,
  findByIdOrFail,
  toEmployeeSummary,
  toPositionSummary,
  toProjectSummary,
} from "@app/core";
import {
  CreateDepartmentDto,
  QueryDepartmentDto,
  UpdateDepartmentDto,
} from "./departments.dto";

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private readonly departments: Repository<Department>,
    @InjectRepository(Position)
    private readonly positions: Repository<Position>,
    @InjectRepository(EmployeeAssignment)
    private readonly assignments: Repository<EmployeeAssignment>,
    @InjectRepository(ProjectDepartmentAssignment)
    private readonly projectDepartments: Repository<ProjectDepartmentAssignment>,
  ) {}

  async create(dto: CreateDepartmentDto) {
    try {
      const department = await this.departments.save(
        this.departments.create({
          code: dto.code,
          name: dto.name,
        }),
      );
      return this.findOne(department.id);
    } catch (error) {
      rethrowUniqueConflict(error, "Department code already exists");
    }
  }

  async findAll(query: QueryDepartmentDto) {
    const qb = this.departments
      .createQueryBuilder("department")
      .orderBy("department.createdAt", "DESC");
    applySearch(
      qb,
      query.search,
      "(department.code ILIKE :search OR department.name ILIKE :search)",
    );

    const page = await paginateQuery(qb, query);
    const positions = await this.loadPositions(
      page.items.map((item) => item.id),
    );
    return {
      ...page,
      items: page.items.map((department) => ({
        ...department,
        positions: (positions.get(department.id) ?? []).map(toPositionSummary),
      })),
    };
  }

  async findOne(id: string) {
    const department = await this.getDepartment(id);
    const positions = await this.positions.find({
      where: { departmentId: id },
      order: { name: "ASC" },
    });
    return { ...department, positions: positions.map(toPositionSummary) };
  }

  async findEmployees(id: string) {
    await this.getDepartment(id);
    const assignments = await this.assignments
      .createQueryBuilder("assignment")
      .innerJoinAndSelect("assignment.position", "position")
      .innerJoinAndSelect("assignment.employee", "employee")
      .leftJoinAndSelect("employee.user", "user")
      .where("position.department_id = :id", { id })
      .orderBy("employee.code", "ASC")
      .getMany();

    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      isPrimary: assignment.isPrimary,
      position: toPositionSummary(assignment.position),
      employee: toEmployeeSummary(assignment.employee),
    }));
  }

  async findProjects(id: string) {
    await this.getDepartment(id);
    const links = await this.projectDepartments.find({
      where: { departmentId: id },
      relations: { project: true },
    });
    return links.map((link) => toProjectSummary(link.project));
  }

  async update(id: string, dto: UpdateDepartmentDto) {
    const department = await this.getDepartment(id);
    if (dto.code !== undefined) department.code = dto.code;
    if (dto.name !== undefined) department.name = dto.name;

    try {
      await this.departments.save(department);
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(error, "Department code already exists");
    }
  }

  async remove(id: string) {
    await this.getDepartment(id);
    const [hasPositions, hasProjects] = await Promise.all([
      this.positions.existsBy({ departmentId: id }),
      this.projectDepartments.existsBy({ departmentId: id }),
    ]);
    if (hasPositions || hasProjects) {
      throw new ConflictException("Department is still in use");
    }
    await this.departments.delete(id);
    return { id };
  }

  private getDepartment(id: string) {
    return findByIdOrFail(this.departments, id, "Department not found");
  }

  private async loadPositions(departmentIds: string[]) {
    const map = new Map<string, Position[]>();
    if (!departmentIds.length) {
      return map;
    }
    const positions = await this.positions.find({
      where: { departmentId: In(departmentIds) },
      order: { name: "ASC" },
    });
    for (const position of positions) {
      const list = map.get(position.departmentId) ?? [];
      list.push(position);
      map.set(position.departmentId, list);
    }
    return map;
  }
}
