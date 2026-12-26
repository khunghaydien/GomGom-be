import { Employee, User } from "@app/database";

export function toPublicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function toEmployeeSummary(employee: Employee) {
  return {
    id: employee.id,
    code: employee.code,
    user: employee.user ? toPublicUser(employee.user) : null,
  };
}

export function toProjectSummary(project: {
  id: string;
  code: string;
  name: string;
  status: string;
}) {
  return {
    id: project.id,
    code: project.code,
    name: project.name,
    status: project.status,
  };
}

export function toDepartmentSummary(department: {
  id: string;
  code: string;
  name: string;
}) {
  return {
    id: department.id,
    code: department.code,
    name: department.name,
  };
}

export function toPositionSummary(position: {
  id: string;
  code: string;
  name: string;
}) {
  return {
    id: position.id,
    code: position.code,
    name: position.name,
  };
}
