import { Body, Controller, Post } from '@nestjs/common';
import { AuthResponse, LoginDto } from '@libs/data';
import { AuthService } from './auth.service';
import { Public } from '@libs/auth';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

}
