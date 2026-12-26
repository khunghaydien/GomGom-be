import { Department } from "./department.entity";
import { Employee } from "./employee.entity";
import { EmployeeAssignment } from "./employee-assignment.entity";
import { Position } from "./position.entity";
import { Project } from "./project.entity";
import { ProjectDepartmentAssignment } from "./project-department-assignment.entity";
import { ProjectDocument } from "./project-document.entity";
import { ProjectEmployeeAssignment } from "./project-employee-assignment.entity";
import { User } from "./user.entity";

export { Department } from "./department.entity";
export { Employee } from "./employee.entity";
export { EmployeeAssignment } from "./employee-assignment.entity";
export { Position } from "./position.entity";
export { Project, ProjectStatus } from "./project.entity";
export { ProjectDepartmentAssignment } from "./project-department-assignment.entity";
export { ProjectDocument } from "./project-document.entity";
export {
  ProjectEmployeeAssignment,
  ProjectEmployeeAssignmentRole,
} from "./project-employee-assignment.entity";
export { User } from "./user.entity";

export const DATABASE_ENTITIES = [
  User,
  Department,
  Position,
  Employee,
  EmployeeAssignment,
  Project,
  ProjectEmployeeAssignment,
  ProjectDepartmentAssignment,
  ProjectDocument,
];
