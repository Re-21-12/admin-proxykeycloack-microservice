import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class ReadPermissionDto {
  @ApiProperty({ example: 'users:read', description: 'Identificador único del permiso' })
  @IsString()
  @IsNotEmpty()
  id: number;

  @ApiPropertyOptional({ example: 'Permiso para leer usuarios', description: 'Descripción del permiso' })
  @IsOptional()
  @IsString()
  name?: string;
}
