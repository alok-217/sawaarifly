import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger'
import { UsersService } from './users.service'
import { UpdateProfileDto } from './dto/update-profile.dto'
import { UploadDocumentDto } from './dto/upload-document.dto'
import { JwtAuthGuard } from '../common/guards/jwt.guard'
import { CurrentUser } from '../common/decorators/user.decorator'

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile with documents' })
  getProfile(@CurrentUser() user: any) {
    return this.usersService.getProfile(user.id)
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, dto)
  }

  @Post('documents')
  @ApiOperation({ summary: 'Upload or update a KYC document' })
  uploadDocument(@CurrentUser() user: any, @Body() dto: UploadDocumentDto) {
    return this.usersService.uploadDocument(user.id, dto)
  }

  @Get('documents')
  @ApiOperation({ summary: 'Get all KYC documents for current user' })
  getDocuments(@CurrentUser() user: any) {
    return this.usersService.getDocuments(user.id)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get public profile of a user (masked phone)' })
  getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id)
  }
}
