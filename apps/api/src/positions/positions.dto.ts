import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import { PaginationQueryDto, Trim } from "@app/core";

export class CreatePositionDto {
  @IsUUID()
  departmentId!: string;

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

export class UpdatePositionDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;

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

export class QueryPositionDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;
}
