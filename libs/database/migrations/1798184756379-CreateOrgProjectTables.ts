import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrgProjectTables1798184756379 implements MigrationInterface {
  name = "CreateOrgProjectTables1798184756379";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "departments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(50) NOT NULL, "name" character varying(150) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_91fddbe23e927e1e525c152baa3" UNIQUE ("code"), CONSTRAINT "PK_839517a681a86bb84cbcc6a1e9d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "email" character varying(255) NOT NULL, "password" character varying(255) NOT NULL, "avatar_url" character varying(2048), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(50) NOT NULL, "user_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_2f88c4dff473076e55ca2568d51" UNIQUE ("code"), CONSTRAINT "UQ_2d83c53c3e553a48dadb9722e38" UNIQUE ("user_id"), CONSTRAINT "REL_2d83c53c3e553a48dadb9722e3" UNIQUE ("user_id"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "positions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "department_id" uuid NOT NULL, "code" character varying(50) NOT NULL, "name" character varying(150) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_f1e61da5eaa8cfe739f7d3cda0f" UNIQUE ("department_id", "code"), CONSTRAINT "PK_17e4e62ccd5749b289ae3fae6f3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "employee_assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "employee_id" uuid NOT NULL, "position_id" uuid NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_71b5a823ed0c4bcb45e8b287df6" UNIQUE ("employee_id", "position_id"), CONSTRAINT "PK_edc3676ac1a9278571e480f9652" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_employee_assignments_primary" ON "employee_assignments" ("employee_id") WHERE "is_primary" = true`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2260cbca14bc3c9879d6e87a07" ON "employee_assignments" ("position_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."projects_status_enum" AS ENUM('draft', 'active', 'on_hold', 'completed', 'cancelled')`,
    );
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(50) NOT NULL, "name" character varying(200) NOT NULL, "status" "public"."projects_status_enum" NOT NULL DEFAULT 'draft', "created_by_id" uuid NOT NULL, "owner_id" uuid NOT NULL, "updated_by_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_d95a87318392465ab663a32cc4f" UNIQUE ("code"), CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a27865a7be17886e3088f4a650" ON "projects" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b1bd2fbf5d0ef67319c91acb5c" ON "projects" ("owner_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "project_department_assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "project_id" uuid NOT NULL, "department_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_bfb61e4057ce9947b41974597a5" UNIQUE ("project_id", "department_id"), CONSTRAINT "PK_879ceb00c0be05429ec3a8cf0e2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_52e83489b50d1196516e1cdf6d" ON "project_department_assignments" ("department_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "project_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "project_id" uuid NOT NULL, "uploaded_by" uuid NOT NULL, "name" character varying(200) NOT NULL, "file_url" character varying(2048) NOT NULL, "uploaded_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c0d7fa982569e84a809aa2ff5d2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b110388cd486948d3265b5bd1d" ON "project_documents" ("uploaded_by") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ce91a721e078a2d9852b61ad8f" ON "project_documents" ("project_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."project_employee_assignments_role_enum" AS ENUM('owner', 'member')`,
    );
    await queryRunner.query(
      `CREATE TABLE "project_employee_assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "project_id" uuid NOT NULL, "employee_id" uuid NOT NULL, "role" "public"."project_employee_assignments_role_enum" NOT NULL DEFAULT 'member', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_e08f6ead20b05ef0c5cee85f617" UNIQUE ("project_id", "employee_id"), CONSTRAINT "PK_7cd0256bd9b89a81443f50578a6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_70c70ef95058c5e6e3f006a965" ON "project_employee_assignments" ("employee_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "positions" ADD CONSTRAINT "FK_e413c6578fcdae9a8fd673c5bc7" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employee_assignments" ADD CONSTRAINT "FK_b79ce57c024dab15607d6f450cd" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employee_assignments" ADD CONSTRAINT "FK_2260cbca14bc3c9879d6e87a077" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_department_assignments" ADD CONSTRAINT "FK_29679dbfc955aaa47f69ff949cb" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_department_assignments" ADD CONSTRAINT "FK_52e83489b50d1196516e1cdf6dc" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_documents" ADD CONSTRAINT "FK_ce91a721e078a2d9852b61ad8f2" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_documents" ADD CONSTRAINT "FK_b110388cd486948d3265b5bd1d4" FOREIGN KEY ("uploaded_by") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_employee_assignments" ADD CONSTRAINT "FK_9e6313ebde24a68e9b24a4f2121" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_employee_assignments" ADD CONSTRAINT "FK_70c70ef95058c5e6e3f006a965c" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "project_employee_assignments" DROP CONSTRAINT "FK_70c70ef95058c5e6e3f006a965c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_employee_assignments" DROP CONSTRAINT "FK_9e6313ebde24a68e9b24a4f2121"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_documents" DROP CONSTRAINT "FK_b110388cd486948d3265b5bd1d4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_documents" DROP CONSTRAINT "FK_ce91a721e078a2d9852b61ad8f2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_department_assignments" DROP CONSTRAINT "FK_52e83489b50d1196516e1cdf6dc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_department_assignments" DROP CONSTRAINT "FK_29679dbfc955aaa47f69ff949cb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employee_assignments" DROP CONSTRAINT "FK_2260cbca14bc3c9879d6e87a077"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employee_assignments" DROP CONSTRAINT "FK_b79ce57c024dab15607d6f450cd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "positions" DROP CONSTRAINT "FK_e413c6578fcdae9a8fd673c5bc7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_70c70ef95058c5e6e3f006a965"`,
    );
    await queryRunner.query(`DROP TABLE "project_employee_assignments"`);
    await queryRunner.query(
      `DROP TYPE "public"."project_employee_assignments_role_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ce91a721e078a2d9852b61ad8f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b110388cd486948d3265b5bd1d"`,
    );
    await queryRunner.query(`DROP TABLE "project_documents"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_52e83489b50d1196516e1cdf6d"`,
    );
    await queryRunner.query(`DROP TABLE "project_department_assignments"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b1bd2fbf5d0ef67319c91acb5c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a27865a7be17886e3088f4a650"`,
    );
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TYPE "public"."projects_status_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2260cbca14bc3c9879d6e87a07"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_employee_assignments_primary"`,
    );
    await queryRunner.query(`DROP TABLE "employee_assignments"`);
    await queryRunner.query(`DROP TABLE "positions"`);
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "departments"`);
  }
}
