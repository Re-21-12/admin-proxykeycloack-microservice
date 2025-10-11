import { IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RoleDto {
  @ApiPropertyOptional({ example: 'admin', description: 'Nombre del rol' })
  @IsString()
  name: string;
}

export class UpdateGroupDto {
  @ApiPropertyOptional({ description: 'Nombre del grupo', example: 'admins' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Descripción del grupo', example: 'Grupo de administradores' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: () => RoleDto, isArray: true, description: 'Roles asociados al grupo' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleDto)
  roles?: RoleDto[];
}
