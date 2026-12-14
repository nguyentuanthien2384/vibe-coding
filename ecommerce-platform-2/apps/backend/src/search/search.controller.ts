import { Controller, Get, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search-query.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('search')
@UseGuards(AuthGuard, RolesGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async search(@Query() queryDto: SearchQueryDto) {
    const data = await this.searchService.searchAll(queryDto);
    return {
      success: true,
      data,
    };
  }
}
