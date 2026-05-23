import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JobsModule } from './jobs/jobs.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkersModule } from './workers/workers.module';
import { QuotesModule } from './quotes/quotes.module';
import { AdminModule } from './admin/admin.module';
import { PaymentsModule } from './payments/payments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AggregatorsModule } from './aggregators/aggregators.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UploadModule } from './upload/upload.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';

@Module({
  imports: [JobsModule, AuthModule, UsersModule, WorkersModule, QuotesModule, AdminModule, PaymentsModule, NotificationsModule, AggregatorsModule, ReviewsModule, UploadModule, WhatsappModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
