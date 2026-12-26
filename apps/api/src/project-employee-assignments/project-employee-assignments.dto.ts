import { IsEnum, IsOptional, IsUUID } from "class-validator";
import { ProjectEmployeeAssignmentRole } from "@app/database";
import { PaginationQueryDto } from "@app/core";

export class CreateProjectEmployeeAssignmentDto {
  @IsUUID()
  projectId!: string;

  @IsUUID()
  employeeId!: string;

  @IsOptional()
  @IsEnum(ProjectEmployeeAssignmentRole)
  role?: ProjectEmployeeAssignmentRole;
}

export class UpdateProjectEmployeeAssignmentDto {
  @IsEnum(ProjectEmployeeAssignmentRole)
  role!: ProjectEmployeeAssignmentRole;
}

export class QueryProjectEmployeeAssignmentDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsUUID()
  employeeId?: string;
}
