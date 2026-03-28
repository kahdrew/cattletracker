import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { CattleService } from './cattle.service';

@Controller('cattle')
export class CattleController {
  constructor(private readonly cattleService: CattleService) {}

  @Post()
  create(@Body() body: any) {
    return this.cattleService.create(body);
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sex') sex?: string,
    @Query('breed') breed?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.cattleService.findAll({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      sex,
      breed,
      status,
      search,
    });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.cattleService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.cattleService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.cattleService.delete(id);
  }
}
