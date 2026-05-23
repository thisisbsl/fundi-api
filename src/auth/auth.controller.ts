import { Controller, Post } from '@nestjs/common';

@Controller('auth')
export class AuthController {

    @Post('auth/register/cutomer')
    registerCustomer(){
        
    }

    @Post('auth/register/worker')
    registerWorker(){}

    @Post('auth/login')
    login(){}

    @Post('auth/refresh')
    refresh(){}

    @Post('auth/logout')
    logout(){}

    @Post('auth/verify-otp')
    verifyOtp(){}


    @Post('auth/forgot-password')
    forgotPassword(){}

    @Post('auth/reset-password')
    resetPassword(){}

}
