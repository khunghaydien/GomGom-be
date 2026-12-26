import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common";
import { User } from "@app/database";
import { SignInDto, SignUpDto } from "./auth.dto";
import { CurrentUser, Public } from "./decorators";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("signUp")
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Public()
  @Post("signIn")
  @HttpCode(200)
  signIn(@Body() dto: SignInDto) {
    return this.authService.signIn(dto);
  }

  @Get("me")
  me(@CurrentUser() user: User) {
    return this.authService.me(user);
  }
}
