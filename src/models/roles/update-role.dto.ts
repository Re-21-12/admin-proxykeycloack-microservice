import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateRoleDto {
  @ApiPropertyOptional({ example: 'super-admin', description: 'Nuevo nombre del rol' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ example: 'Descripción actualizada del rol', description: 'Descripción del rol' })
  @IsOptional()
  @IsString()
  description?: string;
}
