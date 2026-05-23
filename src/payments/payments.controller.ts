import { Controller, Get, Post } from '@nestjs/common';

@Controller('payments')
export class PaymentsController {

    @Post('initiate')
    initiatePayment(){}

    @Post('verify:ref')
    verifyPayment(){}


    @Post('webhook')
    paymentWebhook(){}


    @Post('release/:jobId')
    releasePayment(){}


    @Post('refund/:jobId')
    refundPayment(){}


    @Get('history')
    getPaymentHistory(){}

}
