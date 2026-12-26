import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Department } from "./department.entity";

@Entity("positions")
@Unique(["departmentId", "code"])
export class Position {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "department_id", type: "uuid" })
  departmentId!: string;

  @Column({ type: "varchar", length: 50 })
  code!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;

  @ManyToOne(() => Department, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "department_id" })
  department!: Department;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
