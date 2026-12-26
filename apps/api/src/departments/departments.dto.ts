import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { PaginationQueryDto, Trim } from "@app/core";

export class CreateDepartmentDto {
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code!: string;

  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  name!: string;
}

export class UpdateDepartmentDto {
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
  @MaxLength(150)
  name?: string;
}

export class QueryDepartmentDto extends PaginationQueryDto {}
