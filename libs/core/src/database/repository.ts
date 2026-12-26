import { NotFoundException } from "@nestjs/common";
import {
  FindOneOptions,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from "typeorm";

type WithId = ObjectLiteral & { id: string };

export async function findByIdOrFail<T extends WithId>(
  repo: Repository<T>,
  id: string,
  message: string,
) {
  return findOneOrFail(repo, { where: { id } as FindOptionsWhere<T> }, message);
}

export async function findOneOrFail<T extends ObjectLiteral>(
  repo: Repository<T>,
  options: FindOneOptions<T>,
  message: string,
) {
  const row = await repo.findOne(options);
  if (!row) {
    throw new NotFoundException(message);
  }
  return row;
}

export async function ensureExists<T extends WithId>(
  repo: Repository<T>,
  id: string,
  message: string,
) {
  const exists = await repo.existsBy({ id } as FindOptionsWhere<T>);
  if (!exists) {
    throw new NotFoundException(message);
  }
}
