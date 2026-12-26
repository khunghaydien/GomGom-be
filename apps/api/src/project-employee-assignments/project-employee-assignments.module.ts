import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Employee, Project, ProjectEmployeeAssignment } from "@app/database";
import { ProjectEmployeeAssignmentsController } from "./project-employee-assignments.controller";
import { ProjectEmployeeAssignmentsService } from "./project-employee-assignments.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectEmployeeAssignment, Project, Employee]),
  ],
  controllers: [ProjectEmployeeAssignmentsController],
  providers: [ProjectEmployeeAssignmentsService],
})
export class ProjectEmployeeAssignmentsModule {}
