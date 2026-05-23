import { Controller, Get, Patch } from '@nestjs/common';

@Controller('notifications')
export class NotificationsController {

    @Get()
    getNotifications(){}

    @Patch(':id/read')
    readNotification(){}

    @Patch('read-all')
    readAllNotifications(){}


    @Get('preferences')
    getPreferences(){}

    @Patch('preferences')
    patchPreferences(){}

}
