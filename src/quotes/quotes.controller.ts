import { Controller, Get, Post, Patch, Delete } from '@nestjs/common';

@Controller('')
export class QuotesController {
    @Post('jobs/:id/quotes')
    postQuote(){}

    @Get('jobs/:id/quotes')
    getQuote(){}

    @Get('quotes/:id/accept')
    acceptQuote(){}

    @Post('quotes/:id/decline')
    declineQuote(){}

    @Patch('quotes/:id')
    patchQuote(){}

    @Delete('quotes/:id')
    deleteQuote(){}

}
