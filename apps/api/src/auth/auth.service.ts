import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { DatabaseService, Employee, User } from "@app/database";
import * as bcrypt from "bcryptjs";
import { QueryFailedError, Repository } from "typeorm";
import { rethrowUniqueConflict, toPublicUser } from "@app/core";
import { SignInDto, SignUpDto } from "./auth.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly database: DatabaseService,
  ) {}

  async signUp(dto: SignUpDto) {
    try {
      const password = await bcrypt.hash(dto.password, 10);
      const user = await this.database.dataSource.transaction(
        async (manager) => {
          const saved = await manager.save(
            manager.create(User, {
              name: dto.name,
              email: dto.email,
              password,
            }),
          );
          if (dto.employeeCode) {
            await manager.save(
              manager.create(Employee, {
                userId: saved.id,
                code: dto.employeeCode,
              }),
            );
          }
          return saved;
        },
      );
      return this.toAuthResponse(user);
    } catch (error) {
      if (this.isEmployeeCodeConflict(error, dto.employeeCode)) {
        throw new ConflictException("Employee code already exists");
      }
      rethrowUniqueConflict(error, "Email is already registered");
    }
  }

  async signIn(dto: SignInDto) {
    const user = await this.users
      .createQueryBuilder("user")
      .select([
        "user.id",
        "user.name",
        "user.email",
        "user.avatarUrl",
        "user.createdAt",
        "user.updatedAt",
        "user.password",
      ])
      .where("user.email = :email", { email: dto.email })
      .getOne();

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.toAuthResponse(user);
  }

  me(user: User) {
    return toPublicUser(user);
  }

  private isEmployeeCodeConflict(error: unknown, employeeCode?: string) {
    if (!employeeCode || !(error instanceof QueryFailedError)) {
      return false;
    }
    const driverError = error.driverError as {
      code?: string;
      detail?: string;
    };
    return (
      driverError.code === "23505" &&
      Boolean(driverError.detail?.includes("(code)"))
    );
  }

  private toAuthResponse(user: User) {
    return {
      user: toPublicUser(user),
      accessToken: this.jwt.sign({ sub: user.id, email: user.email }),
    };
  }
}
