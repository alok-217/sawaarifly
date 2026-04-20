import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'
import { PrismaService } from './config/prisma.service'
import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { VehiclesModule } from './modules/vehicles/vehicles.module'
import { BookingsModule } from './modules/bookings/bookings.module'
import { PaymentsModule } from './modules/payments/payments.module'
import { ReviewsModule } from './modules/reviews/reviews.module'
import { NotificationsModule } from './modules/notifications/notifications.module'
import { ChatModule } from './modules/chat/chat.module'
import { RegionsModule } from './modules/regions/regions.module'
import { AdminModule } from './modules/admin/admin.module'
import { InspectionsModule } from './modules/inspections/inspections.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    UsersModule,
    VehiclesModule,
    BookingsModule,
    PaymentsModule,
    ReviewsModule,
    NotificationsModule,
    ChatModule,
    RegionsModule,
    AdminModule,
    InspectionsModule,
  ],
  providers: [
    PrismaService,
    {
      provide: 'APP_PRISMA',
      useExisting: PrismaService,
    },
  ],
  exports: [PrismaService],
})
export class AppModule {}
