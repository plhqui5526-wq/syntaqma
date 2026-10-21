import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getIntroduction(): string {
    return this.appService.getIntroduction();
  }

  @Get('api/introduction')
  getIntroductionApi(): { message: string } {
    return {
      message: this.appService.getIntroduction(),
    };
  }
}
