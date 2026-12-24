import { Controller, Post, Body, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('api/auth')
export class AuthController {
  private logger = new Logger('AuthController');

  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) {
    try {
      this.logger.debug(`Login called with username: ${body.username}`);
      const result = await this.authService.login(body.username, body.password);
      this.logger.debug(`Login successful for user: ${body.username}`);
      return result;
    } catch (error) {
      this.logger.error(`Login failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  @Post('validate')
  async validate(@Body() body: any) {
    try {
      const decoded = await this.authService.validateToken(body.token);
      return { valid: true, user: decoded };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  @Post('seed')
  async seed() {
    await this.authService.seedUsers();
    return { message: 'Test users created successfully' };
  }
}
