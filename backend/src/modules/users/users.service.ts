import { Injectable, NotFoundException, HttpException, HttpStatus } from '@nestjs/common'
import { createHash } from 'crypto'
import { PrismaService } from '../../config/prisma.service'
import { UpdateProfileDto } from './dto/update-profile.dto'
import { UploadDocumentDto } from './dto/upload-document.dto'
import { DocumentType } from '@prisma/client'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        documents: {
          select: {
            id: true,
            type: true,
            file_url: true,
            status: true,
            verified_at: true,
          },
        },
      },
    })

    if (!user) {
      throw new NotFoundException('User not found')
    }

    return user
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      throw new NotFoundException('User not found')
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.photo_url !== undefined && { photo_url: dto.photo_url }),
        ...(dto.current_city !== undefined && { current_city: dto.current_city }),
        ...(dto.language !== undefined && { language: dto.language }),
      },
    })
  }

  async uploadDocument(userId: string, dto: UploadDocumentDto) {
    let ocrData = dto.ocr_data || null

    // For Aadhaar: only store last 4 digits + hash, never full number
    if (dto.type === DocumentType.AADHAAR && dto.ocr_data) {
      const aadhaarNumber = dto.ocr_data['aadhaar_number'] as string | undefined
      if (aadhaarNumber) {
        const hash = createHash('sha256').update(aadhaarNumber.replace(/\s/g, '')).digest('hex')
        const last4 = aadhaarNumber.replace(/\s/g, '').slice(-4)
        ocrData = {
          ...dto.ocr_data,
          aadhaar_number: undefined,
          aadhaar_last4: last4,
          aadhaar_hash: hash,
        }
        // Remove the full Aadhaar number from ocr_data
        delete ocrData['aadhaar_number']
      }
    }

    // Upsert: one document per type per user
    const existing = await this.prisma.document.findFirst({
      where: { user_id: userId, type: dto.type },
    })

    if (existing) {
      return this.prisma.document.update({
        where: { id: existing.id },
        data: {
          file_url: dto.file_url,
          ocr_data: ocrData,
          status: 'PENDING',
          verified_at: null,
          verified_by: null,
        },
      })
    }

    return this.prisma.document.create({
      data: {
        user_id: userId,
        type: dto.type,
        file_url: dto.file_url,
        ocr_data: ocrData,
        status: 'PENDING',
      },
    })
  }

  async getDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { user_id: userId },
      select: {
        id: true,
        type: true,
        file_url: true,
        status: true,
        verified_at: true,
      },
    })
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        photo_url: true,
        primary_role: true,
        kyc_status: true,
        trust_score: true,
        current_city: true,
        created_at: true,
        // Mask phone — only expose last 4 digits
        phone: true,
      },
    })

    if (!user) {
      throw new NotFoundException('User not found')
    }

    // Mask phone: show only last 4 digits
    return {
      ...user,
      phone: user.phone ? `XXXXXX${user.phone.slice(-4)}` : null,
    }
  }
}
