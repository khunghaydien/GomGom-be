import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import { ProjectStatus } from "@app/database";
import { PaginationQueryDto, Trim } from "@app/core";
import { ProjectEmployeeAssignmentRole } from "@app/database";

export class CreateProjectDto {
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code!: string;

  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  memberIds?: string[];
}

export class UpdateProjectDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}

export class UpdateProjectOwnerDto {
  @IsUUID()
  ownerId!: string;
}

export class AddProjectEmployeeDto {
  @IsUUID()
  employeeId!: string;

  @IsOptional()
  @IsEnum(ProjectEmployeeAssignmentRole)
  role?: ProjectEmployeeAssignmentRole;
}

export class AddProjectDepartmentDto {
  @IsUUID()
  departmentId!: string;
}

export class QueryProjectDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsUUID()
  employeeId?: string;
}
