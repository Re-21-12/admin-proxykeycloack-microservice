import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { KeycloakService } from '../shared/keycloak/keycloak.service';
import { LoginDto, RefreshTokenDto } from 'src/models/auth/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly keycloakService: KeycloakService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    try {
      const tokens = await this.keycloakService.loginUser(loginDto.username, loginDto.password);

      return {
        success: true,
        data: tokens,
        message: 'Login successful',
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Login failed',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Post('refresh')
  async refresh(@Body() refreshDto: RefreshTokenDto) {
    try {
      const tokens = await this.keycloakService.refreshToken(refreshDto.refresh_token);

      return {
        success: true,
        data: tokens,
        message: 'Token refreshed successfully',
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Token refresh failed',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Post('validate')
  async validateToken(@Body() body: { token: string }) {
    try {
      const userInfo = await this.keycloakService.validateToken(body.token);

      return {
        success: true,
        data: userInfo,
        message: 'Token is valid',
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Invalid token',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
