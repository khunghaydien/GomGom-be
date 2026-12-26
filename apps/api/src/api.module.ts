import { Module } from "@nestjs/common";
import { CoreModule } from "@app/core";
import { DatabaseModule } from "@app/database";
import { ApiController } from "./api.controller";
import { AuthModule } from "./auth/auth.module";
import { DepartmentsModule } from "./departments/departments.module";
import { EmployeeAssignmentsModule } from "./employee-assignments/employee-assignments.module";
import { EmployeesModule } from "./employees/employees.module";
import { PositionsModule } from "./positions/positions.module";
import { ProjectDepartmentAssignmentsModule } from "./project-department-assignments/project-department-assignments.module";
import { ProjectDocumentsModule } from "./project-documents/project-documents.module";
import { ProjectEmployeeAssignmentsModule } from "./project-employee-assignments/project-employee-assignments.module";
import { ProjectsModule } from "./projects/projects.module";
import { StorageModule } from "./storage";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    CoreModule,
    DatabaseModule.forRoot(),
    AuthModule,
    StorageModule,
    UsersModule,
    EmployeesModule,
    DepartmentsModule,
    PositionsModule,
    EmployeeAssignmentsModule,
    ProjectsModule,
    ProjectEmployeeAssignmentsModule,
    ProjectDepartmentAssignmentsModule,
    ProjectDocumentsModule,
  ],
  controllers: [ApiController],
})
export class ApiModule {}
