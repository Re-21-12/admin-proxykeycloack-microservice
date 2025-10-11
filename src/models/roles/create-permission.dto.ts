import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({ example: 'user:create', description: 'Nombre del permiso fino (ej. user:create)' })
  @IsString()
  name: string;
}
