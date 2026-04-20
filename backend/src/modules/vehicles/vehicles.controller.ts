import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { VehiclesService } from './vehicles.service'
import { SearchService } from './search.service'
import { CreateVehicleDto } from './dto/create-vehicle.dto'
import { UpdateVehicleDto } from './dto/update-vehicle.dto'
import { SearchVehicleDto } from './dto/search-vehicle.dto'
import { JwtAuthGuard } from '../common/guards/jwt.guard'
import { Public } from '../common/decorators/public.decorator'
import { CurrentUser } from '../common/decorators/user.decorator'
import { VehicleStatus } from '@prisma/client'

@Controller('vehicles')
@UseGuards(JwtAuthGuard)
export class VehiclesController {
  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly searchService: SearchService,
  ) {}

  @Public()
  @Get('search')
  async search(@Query() dto: SearchVehicleDto) {
    return this.searchService.search(dto)
  }

  @Get('mine')
  async getMyVehicles(@CurrentUser('sub') userId: string) {
    return this.vehiclesService.getMyVehicles(userId)
  }

  @Post()
  async createVehicle(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateVehicleDto,
  ) {
    return this.vehiclesService.createVehicle(userId, dto)
  }

  @Public()
  @Get(':id')
  async getVehicleById(@Param('id') id: string) {
    return this.vehiclesService.getVehicleById(id)
  }

  @Patch(':id')
  async updateVehicle(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateVehicleDto,
  ) {
    return this.vehiclesService.updateVehicle(id, userId, dto)
  }

  @Delete(':id')
  async deleteVehicle(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.vehiclesService.deleteVehicle(id, userId)
  }

  @Patch(':id/status')
  async updateVehicleStatus(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body('status') status: VehicleStatus,
  ) {
    return this.vehiclesService.updateVehicleStatus(id, userId, status)
  }
}
