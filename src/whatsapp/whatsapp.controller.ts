import { Controller, Post, Get } from '@nestjs/common';

@Controller('whatsapp')
export class WhatsappController {
    @Post('webhook')
    webhook(){}

    @Post('send')
    send(){}

    @Get('session/:phone')
    getMessage(){}
}
