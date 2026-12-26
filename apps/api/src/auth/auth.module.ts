import { Global, Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  Employee,
  Project,
  ProjectDepartmentAssignment,
  ProjectDocument,
  ProjectEmployeeAssignment,
  User,
} from "@app/database";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AuthGuard, EmployeeGuard, ProjectGuard } from "./guards";

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Employee,
      Project,
      ProjectEmployeeAssignment,
      ProjectDepartmentAssignment,
      ProjectDocument,
    ]),
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          throw new Error("JWT_SECRET is required");
        }
        return {
          secret,
          signOptions: { expiresIn: "7d" },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: EmployeeGuard },
    { provide: APP_GUARD, useClass: ProjectGuard },
  ],
})
export class AuthModule {}
