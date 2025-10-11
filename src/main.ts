import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://frontend:4200',
      'http://157.180.19.137',
      'http://157.180.19.137:4200',
      'http://157.180.19.137:3000',
      'http://157.180.19.137:8080',
      'http://157.180.19.137:5000',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:8080',
      'http://127.0.0.1:4200',
      'http://backend:5000',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    // credentials: true, // Si necesitas cookies/credenciales
  });
  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('Admin Service API')
    .setDescription('Documentación de la API')
    .setVersion('1.0')
    .addBearerAuth() // opcional, elimina si no usas auth tipo Bearer
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
}
bootstrap().catch(err => {
  // Manejar el error de arranque y salir con código de fallo
  // Puedes ajustar el logging según tus necesidades
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
