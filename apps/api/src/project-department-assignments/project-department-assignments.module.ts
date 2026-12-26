import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  Department,
  Project,
  ProjectDepartmentAssignment,
} from "@app/database";
import { ProjectDepartmentAssignmentsController } from "./project-department-assignments.controller";
import { ProjectDepartmentAssignmentsService } from "./project-department-assignments.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectDepartmentAssignment,
      Project,
      Department,
    ]),
  ],
  controllers: [ProjectDepartmentAssignmentsController],
  providers: [ProjectDepartmentAssignmentsService],
})
export class ProjectDepartmentAssignmentsModule {}
