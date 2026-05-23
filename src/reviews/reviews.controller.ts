import { Controller, Post, Get, Patch } from '@nestjs/common';

@Controller()
export class ReviewsController {

    @Post('jobs/:id/review')
    postReview(){}

    @Get('workers/:id/reviews')
    getWorkerReviews(){}

    @Get('reviews/:id')
    getReview(){}

    @Patch('reviews/:id/flag')
    flagReview(){}

}
