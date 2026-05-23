import { Injectable, Param, Body } from '@nestjs/common';
import type { jobDto } from './dto/jobs.dto';

@Injectable()
export class JobsService {

    
    jobs: jobDto[] = [
        {id: 1, quote: 'I need a cleaner to come clean up my new apartment i just painted.', workerField: 'Cleaner', urgency: 'Emergency', materials: false},
        {id: 2, quote: 'I need a painter to come paint my new apartment i just rented.', workerField: 'Painter', urgency: 'Normal', materials: true},
        {id: 3, quote: 'I need a electrician to come fix up my sockets.', workerField: 'Electrician', urgency: 'Normal', materials: false},
        {id: 4, quote: 'I need a carpenter to measure my room and build me a wardwrobe.', workerField: 'Carpenter', urgency: 'Normal', materials: false},
        {id: 5, quote: 'I need a generator repairer to come change my gen oil and plug.', workerField: 'Generator Repairer', urgency: 'Normal', materials: true}
    ];

    findJobs(): jobDto[] {
        return this.jobs;
    }

    addJob(@Body() job: jobDto){
        return [...this.jobs, job];
    }

    
    findJob(@Param('id') id: number){
        return this.jobs[id-1]
    }

    removeJob(@Param('id') id: number){
    return this.jobs.filter(job => {
      return job.id != id
    });
    }
}
