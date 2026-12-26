import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { ObjectLiteral, SelectQueryBuilder } from "typeorm";
import { Trim } from "../decorators/trim.decorator";

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @Trim()
  @IsString()
  search?: string;
}

export type PaginatedResult<T> = {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export function paginate<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

export function paginationSkip(page: number, limit: number) {
  return (page - 1) * limit;
}

export function likeSearch(search?: string) {
  const value = search?.trim();
  return value ? `%${value}%` : null;
}

export function applySearch<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  search: string | undefined,
  expression: string,
) {
  const value = likeSearch(search);
  if (value) {
    qb.andWhere(expression, { search: value });
  }
}

export function applyEq<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  column: string,
  param: string,
  value: string | boolean | undefined,
) {
  if (value !== undefined) {
    qb.andWhere(`${column} = :${param}`, { [param]: value });
  }
}

export async function paginateQuery<T extends ObjectLiteral, R = T>(
  qb: SelectQueryBuilder<T>,
  query: Pick<PaginationQueryDto, "page" | "limit">,
  map?: (row: T) => R,
): Promise<PaginatedResult<R>> {
  const [rows, total] = await qb
    .skip(paginationSkip(query.page, query.limit))
    .take(query.limit)
    .getManyAndCount();

  return paginate(
    (map ? rows.map(map) : rows) as R[],
    total,
    query.page,
    query.limit,
  );
}
