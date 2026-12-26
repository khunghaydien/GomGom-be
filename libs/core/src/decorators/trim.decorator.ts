import { Transform } from "class-transformer";

const trimString = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const lowerCaseString = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.toLowerCase() : value;

export function Trim() {
  return Transform(trimString);
}

export function ToLowerCase() {
  return Transform(lowerCaseString);
}
