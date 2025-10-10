import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRolesTable1670000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Solo crear la estructura de las tablas
    const rolesTableExists = await queryRunner.hasTable('Roles');
    if (!rolesTableExists) {
      await queryRunner.query(`
        CREATE TABLE "Roles" (
          "Id_Rol" SERIAL PRIMARY KEY,
          "Nombre" VARCHAR NOT NULL,
          "CreatedAt" TIMESTAMP DEFAULT NOW(),
          "CreatedBy" INTEGER DEFAULT 0,
          "UpdatedAt" TIMESTAMP NULL,
          "UpdatedBy" INTEGER DEFAULT 0
        )
      `);
    }

    const permisosTableExists = await queryRunner.hasTable('Permisos');
    if (!permisosTableExists) {
      await queryRunner.query(`
        CREATE TABLE "Permisos" (
          "Id_Permiso" SERIAL PRIMARY KEY,
          "Nombre" VARCHAR NOT NULL,
          "CreatedAt" TIMESTAMP DEFAULT NOW(),
          "Id_Rol" INTEGER NOT NULL DEFAULT 1,
          "CreatedBy" INTEGER DEFAULT 0,
          "UpdatedAt" TIMESTAMP NULL,
          "UpdatedBy" INTEGER DEFAULT 0
        )
      `);
    }

    // Crear FK solo si ambas tablas existen
    const fkExists = await queryRunner.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.table_constraints 
      WHERE constraint_name = 'FK_Permisos_Roles_Id_Rol' 
      AND table_name = 'Permisos'
    `);

    if (fkExists[0].count === '0') {
      await queryRunner.query(`
        ALTER TABLE "Permisos"
        ADD CONSTRAINT "FK_Permisos_Roles_Id_Rol"
        FOREIGN KEY ("Id_Rol") REFERENCES "Roles"("Id_Rol") ON DELETE NO ACTION;
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "Permisos"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "Roles"`);
  }
}
