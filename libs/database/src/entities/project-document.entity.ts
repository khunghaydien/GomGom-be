import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Employee } from "./employee.entity";
import { Project } from "./project.entity";

@Entity("project_documents")
@Index(["projectId"])
@Index(["uploadedById"])
export class ProjectDocument {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "project_id", type: "uuid" })
  projectId!: string;

  @Column({ name: "uploaded_by", type: "uuid" })
  uploadedById!: string;

  @Column({ type: "varchar", length: 200 })
  name!: string;

  @Column({ name: "file_url", type: "varchar", length: 2048 })
  fileUrl!: string;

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
  @JoinColumn({ name: "uploaded_by" })
  uploadedBy!: Employee;

  @CreateDateColumn({ name: "uploaded_at", type: "timestamptz" })
  uploadedAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
