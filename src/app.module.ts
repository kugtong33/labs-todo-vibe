import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { TerminusModule } from '@nestjs/terminus';
import { JwtModule } from '@nestjs/jwt';
import { join } from 'path';
import { HealthModule } from './health/health.module';
import ms from 'ms';

@Module({
  imports: [
    // Mongo
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/todo'),


    // Scheduling
    ScheduleModule.forRoot(),

    // Throttling
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
        limit: parseInt(process.env.THROTTLE_LIMIT || '20', 10),
      },
    ]),

    // Health checks
    TerminusModule,

    // JWT auth basics (secret should be in env)
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev',
      signOptions: { expiresIn: parseInt(process.env.JWT_EXPIRES_IN || '3000', 10) },
    }),

    // GraphQL schema-first using existing schema.gql (Relay-compliant)
  GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      typePaths: [join(process.cwd(), 'schema.gql')],
      fieldResolverEnhancers: ['interceptors'],
      // Enable playground in dev
      playground: true,
      introspection: true,
      // Relay conventions often need custom resolvers for Node interface; placeholder
      buildSchemaOptions: {
        // future: add plugins or directives
      },
      context: ({ req }: { req: any }) => ({ req }),
    }),
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
