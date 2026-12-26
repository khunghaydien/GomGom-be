import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  Department,
  Employee,
  Project,
  ProjectDepartmentAssignment,
  ProjectDocument,
  ProjectEmployeeAssignment,
} from "@app/database";
import { ProjectsController } from "./projects.controller";
import { ProjectsService } from "./projects.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Project,
      Employee,
      Department,
      ProjectEmployeeAssignment,
      ProjectDepartmentAssignment,
      ProjectDocument,
    ]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}
