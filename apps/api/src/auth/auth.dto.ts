import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { ToLowerCase, Trim } from "@app/core";

export class SignUpDto {
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @Trim()
  @ToLowerCase()
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  employeeCode?: string;
}

export class SignInDto {
  @Trim()
  @ToLowerCase()
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  password!: string;
}
