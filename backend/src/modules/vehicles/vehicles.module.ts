import { Module } from '@nestjs/common'
import { VehiclesController } from './vehicles.controller'
import { VehiclesService } from './vehicles.service'
import { SearchService } from './search.service'
import { PrismaService } from '../../config/prisma.service'

@Module({
  controllers: [VehiclesController],
  providers: [VehiclesService, SearchService, PrismaService],
  exports: [VehiclesService],
})
export class VehiclesModule {}
