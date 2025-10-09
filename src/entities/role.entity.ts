import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { Permiso } from './permission.entity';

@Entity('Roles')
export class Rol {
  @PrimaryColumn({ name: 'Id_Rol', type: 'int' })
  idRol: number;

  @Column({ name: 'Nombre', type: 'varchar' })
  nombre: string;

  @Column({ name: 'CreatedAt', type: 'timestamp', nullable: true })
  createdAt?: Date;

  @Column({ name: 'CreatedBy', type: 'int', nullable: true })
  createdBy?: number;

  @Column({ name: 'UpdatedAt', type: 'timestamp', nullable: true })
  updatedAt?: Date;

  @Column({ name: 'UpdatedBy', type: 'int', nullable: true })
  updatedBy?: number;

  @OneToMany(() => Permiso, permiso => permiso.rol)
  permisos: Permiso[];
}
