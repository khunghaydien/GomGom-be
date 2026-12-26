import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import { PaginationQueryDto, Trim } from "@app/core";

export class CreateEmployeeDto {
  @IsUUID()
  userId!: string;

  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code!: string;
}

export class UpdateEmployeeDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code?: string;
}

export class QueryEmployeeDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsUUID()
  positionId?: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === "true")
  @IsBoolean()
  isPrimary?: boolean;
}
