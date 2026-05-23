import { Controller, Post, Get } from '@nestjs/common';

@Controller('aggregators')
export class AggregatorsController {

    @Post('apply')
    applyasAggregrator(){}

    @Get('me/workers')
    getAggregatorWorkers(){}

    @Get('me/earnings')
    getAggregatorEarnings(){}

    @Post('me/onboard-worker')
    onboardWorker(){}

    @Get('me/dashboard')
    getAggregatorDashboard(){}
}
