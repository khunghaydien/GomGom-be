import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { InjectRepository } from "@nestjs/typeorm";
import { Employee, User } from "@app/database";
import { Request } from "express";
import { Repository } from "typeorm";
import { PROJECT_OWNER_KEY, REQUIRE_EMPLOYEE_KEY } from "../decorators";

@Injectable()
export class EmployeeGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];
    const required =
      this.reflector.getAllAndOverride<boolean>(
        REQUIRE_EMPLOYEE_KEY,
        targets,
      ) ||
      this.reflector.getAllAndOverride<boolean>(PROJECT_OWNER_KEY, targets);
    if (!required) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: User; employee?: Employee }>();
    if (request.employee) {
      return true;
    }
    if (!request.user) {
      throw new ForbiddenException("Employee profile required");
    }

    const employee = await this.employees.findOneBy({
      userId: request.user.id,
    });
    if (!employee) {
      throw new ForbiddenException("Employee profile required");
    }

    request.employee = employee;
    return true;
  }
}
