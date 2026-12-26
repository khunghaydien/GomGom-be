import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Employee } from "./employee.entity";
import { Position } from "./position.entity";

@Entity("employee_assignments")
@Unique(["employeeId", "positionId"])
@Index(["positionId"])
@Index("UQ_employee_assignments_primary", ["employeeId"], {
  unique: true,
  where: `"is_primary" = true`,
})
export class EmployeeAssignment {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "employee_id", type: "uuid" })
  employeeId!: string;

  @Column({ name: "position_id", type: "uuid" })
  positionId!: string;

  @Column({ name: "is_primary", type: "boolean", default: false })
  isPrimary!: boolean;

  @ManyToOne(() => Employee, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "employee_id" })
  employee!: Employee;

  @ManyToOne(() => Position, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "position_id" })
  position!: Position;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
