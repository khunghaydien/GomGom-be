import { Controller, Get } from "@nestjs/common";
import { Public } from "./auth";

@Public()
@Controller()
export class ApiController {
  @Get()
  root() {
    return { name: "gomgom-api", version: "0.0.1" };
  }
}
