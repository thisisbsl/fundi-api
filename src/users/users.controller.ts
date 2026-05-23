import { Controller, Get, Patch, Post, Delete } from '@nestjs/common';

@Controller('users')
export class UsersController {

    @Get('me')
    getUser(){}

    @Patch('me')
    patchUser(){}

    @Post('me/avatar')
    postUserAvatar(){}


    @Get('me/jobs')
    getUserJobs(){}


    @Post('me/push-token')
    postUserPushToken(){}


    @Delete('me')
    deleteUser(){}
}
