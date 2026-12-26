import { IsOptional, IsUUID } from "class-validator";
import { PaginationQueryDto } from "@app/core";

export class CreateProjectDepartmentAssignmentDto {
  @IsUUID()
  projectId!: string;

  @IsUUID()
  departmentId!: string;
}

export class QueryProjectDepartmentAssignmentDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;
}
