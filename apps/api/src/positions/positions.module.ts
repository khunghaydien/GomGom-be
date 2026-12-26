import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Department, EmployeeAssignment, Position } from "@app/database";
import { PositionsController } from "./positions.controller";
import { PositionsService } from "./positions.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([Position, Department, EmployeeAssignment]),
  ],
  controllers: [PositionsController],
  providers: [PositionsService],
})
export class PositionsModule {}
