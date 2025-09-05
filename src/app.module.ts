// app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotebooksModule } from './notebooks/notebooks.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

const isTest = process.env.NODE_ENV === 'test';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',   // o 127.0.0.1
      port: 3306,
      username: 'root',
      password: 'espigas3112',
      database: 'servicio_tecnico',
      charset: 'utf8mb4',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      autoLoadEntities: true,  // detecta las entidades automáticamente
      synchronize: true,       // crea las tablas según tus entidades
    }),
    NotebooksModule,
  ],
  controllers: [AppController],  // 👈 Aca agregás tu controller
  providers: [AppService],       // 👈 Aca tu service
})
export class AppModule {}

