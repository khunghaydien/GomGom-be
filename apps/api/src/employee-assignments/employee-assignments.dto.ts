import { Transform } from "class-transformer";
import { IsBoolean, IsOptional, IsUUID } from "class-validator";
import { PaginationQueryDto } from "@app/core";

export class CreateEmployeeAssignmentDto {
  @IsUUID()
  employeeId!: string;

  @IsUUID()
  positionId!: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class UpdateEmployeeAssignmentDto {
  @IsOptional()
  @IsUUID()
  positionId?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class QueryEmployeeAssignmentDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  employeeId?: string;

  @IsOptional()
  @IsUUID()
  positionId?: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === "true")
  @IsBoolean()
  isPrimary?: boolean;
}
