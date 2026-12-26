import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  Department,
  EmployeeAssignment,
  Position,
  ProjectDepartmentAssignment,
} from "@app/database";
import { DepartmentsController } from "./departments.controller";
import { DepartmentsService } from "./departments.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Department,
      Position,
      EmployeeAssignment,
      ProjectDepartmentAssignment,
    ]),
  ],
  controllers: [DepartmentsController],
  providers: [DepartmentsService],
})
export class DepartmentsModule {}
