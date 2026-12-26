import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Project, ProjectDocument } from "@app/database";
import { ProjectDocumentsController } from "./project-documents.controller";
import { ProjectDocumentsService } from "./project-documents.service";

@Module({
  imports: [TypeOrmModule.forFeature([ProjectDocument, Project])],
  controllers: [ProjectDocumentsController],
  providers: [ProjectDocumentsService],
})
export class ProjectDocumentsModule {}
