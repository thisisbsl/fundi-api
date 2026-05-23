import { Injectable, Param } from '@nestjs/common';
import { UserDto } from './dto/users.dto';
// import { jobDto } from './dto/jobs.dto';

@Injectable()
export class AppService {
  users: UserDto[] = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 3, name: 'Charlie' }
    ];



  getHello(): string {
    return 'Hello World! My first nest project, jajajajaja!';
  }

  findAll() : UserDto[] {
      return this.users
  }

  findOne(@Param('id') id: number){
      
    return this.users[id-1]
  }
}
