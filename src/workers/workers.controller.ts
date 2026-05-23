import { Controller, Get, Patch, Post } from '@nestjs/common';

@Controller('workers')
export class WorkersController {

    @Get('')
    getWorkers(){}

    @Get('nearby')
    getWorkersNearby(){}

    @Get(':id')
    getWorker(){}

    @Patch('me/profile')
    patchWorkerProfile(){}

    @Patch('me/availability')
    patchWorkerAvailability(){}

    @Post('me/portfolio')
    postWorkerPortfolio(){}


    @Post('me/verify-nin')
    verifyWorkerNin(){}
    

    @Get('me/earnings')
    getWorkerEarnings(){}

}
