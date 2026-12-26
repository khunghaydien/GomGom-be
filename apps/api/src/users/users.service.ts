import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Employee, User } from "@app/database";
import * as bcrypt from "bcryptjs";
import { Repository } from "typeorm";
import {
  rethrowUniqueConflict,
  applySearch,
  paginateQuery,
  findByIdOrFail,
  toPublicUser,
} from "@app/core";
import { CreateUserDto, QueryUserDto, UpdateUserDto } from "./users.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  async create(dto: CreateUserDto) {
    try {
      const user = await this.users.save(
        this.users.create({
          name: dto.name,
          email: dto.email,
          password: await bcrypt.hash(dto.password, 10),
          avatarUrl: dto.avatarUrl ?? null,
        }),
      );
      return toPublicUser(user);
    } catch (error) {
      rethrowUniqueConflict(error, "Email is already registered");
    }
  }

  async findAll(query: QueryUserDto) {
    const qb = this.users
      .createQueryBuilder("user")
      .orderBy("user.createdAt", "DESC");
    applySearch(
      qb,
      query.search,
      "(user.name ILIKE :search OR user.email ILIKE :search)",
    );
    return paginateQuery(qb, query, toPublicUser);
  }

  async findOne(id: string) {
    return toPublicUser(await this.getUser(id));
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.getUser(id);
    const patch: Partial<User> = {};
    if (dto.name !== undefined) patch.name = dto.name;
    if (dto.email !== undefined) patch.email = dto.email;
    if (dto.avatarUrl !== undefined) patch.avatarUrl = dto.avatarUrl;
    if (dto.password !== undefined) {
      patch.password = await bcrypt.hash(dto.password, 10);
    }

    try {
      if (Object.keys(patch).length) {
        await this.users.update(id, patch);
      }
      return this.findOne(id);
    } catch (error) {
      rethrowUniqueConflict(error, "Email is already registered");
    }
  }

  async remove(id: string) {
    await this.getUser(id);
    if (await this.employees.existsBy({ userId: id })) {
      throw new ConflictException("User is linked to an employee profile");
    }
    await this.users.delete(id);
    return { id };
  }

  private getUser(id: string) {
    return findByIdOrFail(this.users, id, "User not found");
  }
}
