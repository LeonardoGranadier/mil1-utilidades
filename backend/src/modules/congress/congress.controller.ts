import { Controller, Get, Param } from '@nestjs/common';
import { CongressService } from './congress.service.js';

@Controller('congress')
export class CongressController {
  constructor(private readonly congressService: CongressService) {}

  @Get('deputies')
  getDeputies() {
    return this.congressService.getDeputies();
  }

  @Get('deputies/:id/expenses/:year')
  getDeputyExpenses(@Param('id') id: string, @Param('year') year: string) {
    return this.congressService.getDeputyExpenses(id, year);
  }

  @Get('deputies/:id/votes')
  getDeputyVotes(@Param('id') id: string) {
    return this.congressService.getDeputyVotes(id);
  }

  @Get('senators')
  getSenators() {
    return this.congressService.getSenators();
  }

  @Get('senators/:id/expenses/:year')
  getSenatorExpenses(@Param('id') id: string, @Param('year') year: string) {
    return this.congressService.getSenatorExpenses(id, year);
  }

  @Get('senators/:id/votes')
  getSenatorVotes(@Param('id') id: string) {
    return this.congressService.getSenatorVotes(id);
  }
}
