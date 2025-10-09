import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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
