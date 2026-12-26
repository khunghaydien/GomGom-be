import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { Employee } from "./employee.entity";
import { Project } from "./project.entity";

export enum ProjectEmployeeAssignmentRole {
  OWNER = "owner",
  MEMBER = "member",
}

@Entity("project_employee_assignments")
@Unique(["projectId", "employeeId"])
@Index(["employeeId"])
export class ProjectEmployeeAssignment {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "project_id", type: "uuid" })
  projectId!: string;

  @Column({ name: "employee_id", type: "uuid" })
  employeeId!: string;

  @Column({
    type: "enum",
    enum: ProjectEmployeeAssignmentRole,
    default: ProjectEmployeeAssignmentRole.MEMBER,
  })
  role!: ProjectEmployeeAssignmentRole;

  @ManyToOne(() => Project, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "project_id" })
  project!: Project;

  @ManyToOne(() => Employee, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "employee_id" })
  employee!: Employee;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;
}
