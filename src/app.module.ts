import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { KeycloakModule } from './shared/keycloak/keycloak.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permiso } from './entities/permission.entity';
import { Rol } from './entities/role.entity';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    KeycloakModule,

    TypeOrmModule.forRoot({
      type: (process.env.DB_TYPE as any) || 'postgres',
      host: process.env.DB_HOST || 'postgres_keycloak',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [Rol, Permiso],
      migrations: ['dist/migrations/*.js'], // Migraciones compiladas
      migrationsRun: true, // Ejecutar migraciones automáticamente al iniciar
      synchronize: false, // Desactivar para usar migraciones
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
