import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class ReadRolDto {
  @ApiProperty({ example: 'Admin', description: 'Identificador único del rol' })
  @IsString()
  @IsNotEmpty()
  Id_rol: number;

  @ApiPropertyOptional({ example: 'Rol de administrador', description: 'Descripción del rol' })
  @IsOptional()
  @IsString()
  Nombre?: string;
}
