import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GroupRoleDto {
  @ApiProperty({ example: 'admin', description: 'Nombre del rol' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateGroupDto {
  @ApiProperty({ example: 'admins', description: 'Nombre del grupo' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Grupo de administradores', description: 'Descripción del grupo' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: () => GroupRoleDto, isArray: true, description: 'Roles asociados al grupo' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GroupRoleDto)
  roles?: GroupRoleDto[];
}
