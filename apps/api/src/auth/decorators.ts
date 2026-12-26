import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from "@nestjs/common";
import { Employee, User } from "@app/database";
import { Request } from "express";

export const IS_PUBLIC_KEY = "isPublic";
export const REQUIRE_EMPLOYEE_KEY = "requireEmployee";
export const PROJECT_OWNER_KEY = "projectOwner";

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
export const RequireEmployee = () => SetMetadata(REQUIRE_EMPLOYEE_KEY, true);
export const ProjectOwner = () => SetMetadata(PROJECT_OWNER_KEY, true);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): User => {
    return ctx.switchToHttp().getRequest<Request & { user: User }>().user;
  },
);

export const CurrentEmployee = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Employee => {
    return ctx.switchToHttp().getRequest<Request & { employee: Employee }>()
      .employee;
  },
);
