import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Employee, EmployeeAssignment, Position } from "@app/database";
import { EmployeeAssignmentsController } from "./employee-assignments.controller";
import { EmployeeAssignmentsService } from "./employee-assignments.service";

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeAssignment, Employee, Position])],
  controllers: [EmployeeAssignmentsController],
  providers: [EmployeeAssignmentsService],
})
export class EmployeeAssignmentsModule {}
