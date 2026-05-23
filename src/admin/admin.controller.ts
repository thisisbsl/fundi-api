import { Controller, Get, Patch } from '@nestjs/common';

@Controller('admin')
export class AdminController {

    @Get('workers/pending')
    pendingWorkers(){}

    @Patch('workers/:id/approve')
    approveWorker(){}

    @Patch('workers/:id/suspend')
    suspendWorker(){}

    @Get('disputes')
    getDisputes(){}

    @Patch('workers/:id/resolve')
    resolveDispute(){}

    @Get('analytics')
    getAnalytics(){}

}
