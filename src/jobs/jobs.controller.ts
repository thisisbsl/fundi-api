import { Controller, Get, Patch, Post, Delete, Param, Body } from '@nestjs/common';
import { JobsService } from './jobs.service';
import type { jobDto } from './dto/jobs.dto';

@Controller('jobs')
export class JobsController {
    constructor (private jobsService: JobsService) {}

// FIRST ROUTE DOESNT EXIST IN THE CONTROLLER ARCHITECTURE (GET JOBS)
        @Get()
        findJobs() {
            return this.jobsService.findJobs();
        }

        @Post()
        addJob(@Body() job: jobDto){
            return this.jobsService.addJob(job)
        }
    
        @Get(':id')
        findJob(@Param('id') id: number){
            return this.jobsService.findJob(id);
        }
    
        @Delete(':id')
        removeJob(@Param('id') id: number){
            return this.jobsService.removeJob(id);
        }
    
        @Get('me/active')
        getActiveJobs(){
            return {}
        }
    
        @Get('me/history')
        getJobsHistory(){
            return {}
        }
    
        @Patch(':id/cancel')
        cancelJob(@Param('id') id: number){
            return {}
        }
    
        @Patch(':id/complete')
        completeJob(@Param('id') id: number){
            return {}
        }
    
        @Patch(':id/confirm')
        confirmJob(@Param('id') id: number){
            return {}
        }
    
        @Post(':id/assessment-report')
        createAssessmentReport(@Param('id') id: number, @Body() report: string){
            return {}
        }
    
        @Patch(':id/assessment-report/respond')
        repondAssessmentReport(@Param('id') id: number, @Body() report: string){
            return report;
        }
    
        @Post(':id/amendment')
        amendJob(@Param('id') id: number, @Body() amends : []){
            return amends;
        }
    
        @Post(':id/amendment/repond')
        amendJobreponse(@Param('id') id: number, @Body() amendresponse : []){
            return amendresponse;
        }

}
