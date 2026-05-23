import { Controller, Get, Post, Body, Param, ParseIntPipe, Delete, Patch } from '@nestjs/common';
import { AppService } from './app.service';
import type { UserDto } from "./dto/users.dto";
// import type { jobDto } from './dto/jobs.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  users: UserDto[] = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 3, name: 'Charlie' }
  ];

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('users')
  findAll() : UserDto[] {
    return this.appService.findAll()
  }

  @Post('users')
  create(@Body() user: UserDto){
      return [...this.users, user]
  }

  @Get('users/:id')
  findOne(@Param('id') id: number){
    
    return this.appService.findOne(id);
  }

  @Patch('users/:id')
  update(@Param('id') id: number, @Body() userdto: UserDto ){
    return userdto;
  }

  @Delete('users/:id')
  remove(@Param('id') id: number){
    return this.users.filter(user => {
      return user.id != id
    })
  }


}
