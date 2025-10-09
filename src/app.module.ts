import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { KeycloakModule } from './shared/keycloak/keycloak.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permiso } from './entities/permission.entity';
import { Rol } from './entities/role.entity';
@Module({
  imports: [
    KeycloakModule,
    TypeOrmModule.forRoot({
      type: (process.env.DB_TYPE as any) || 'postgres',
      host: process.env.DB_HOST || 'postgres_keycloak',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [Rol, Permiso],
      synchronize: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
