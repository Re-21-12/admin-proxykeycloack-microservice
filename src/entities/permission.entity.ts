import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Rol } from './role.entity';

@Entity('Permisos')
export class Permiso {
  @PrimaryColumn({ name: 'Id_Permiso', type: 'int' })
  idPermiso: number;

  @Column({ name: 'Nombre', type: 'varchar' })
  nombre: string;

  @Column({ name: 'CreatedAt', type: 'timestamp', nullable: true })
  createdAt?: Date;

  @Column({ name: 'Id_Rol', type: 'int' })
  idRol: number;

  @Column({ name: 'CreatedBy', type: 'int', nullable: true })
  createdBy?: number;

  @Column({ name: 'UpdatedAt', type: 'timestamp', nullable: true })
  updatedAt?: Date;

  @Column({ name: 'UpdatedBy', type: 'int', nullable: true })
  updatedBy?: number;

  @ManyToOne(() => Rol, rol => rol.permisos)
  @JoinColumn({ name: 'Id_Rol' })
  rol: Rol;
}
