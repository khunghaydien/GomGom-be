import { ConflictException } from "@nestjs/common";
import { QueryFailedError } from "typeorm";

type PostgresError = {
  code?: string;
};

export function rethrowUniqueConflict(error: unknown, message: string): never {
  if (error instanceof QueryFailedError) {
    const driverError = error.driverError as PostgresError;
    if (driverError.code === "23505") {
      throw new ConflictException(message);
    }
  }

  throw error;
}
