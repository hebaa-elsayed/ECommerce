import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './User/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import {
  BrandModule,
  AuthModule,
  CategoryModule,
  ProductModule,
  CartModule,
  OrderModule,
} from './Modules/feature.modules';
import { GlobalModule } from './Modules/global.module';
import { CacheModule } from '@nestjs/cache-manager';
import KeyvRedis from '@keyv/redis';
import { PaymentModule } from './Payment/payment.module';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GQlModule } from './GraphQl/graphql.module';
@Module({
  imports: [
    CategoryModule,
    AuthModule,
    BrandModule,
    GlobalModule,
    ProductModule,
    CartModule,
    OrderModule,
    UserModule,
    PaymentModule,
    MongooseModule.forRoot(process.env.DB_URL as string),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: './src/schema.gql',
    }),
    GQlModule,
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        stores: [new KeyvRedis('redis://localhost:6379')],
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
