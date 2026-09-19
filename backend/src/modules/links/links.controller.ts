import { Body, Controller, Get, HttpStatus, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CreateShortLinkDto } from './dto/create-short-link.dto.js';
import { LinksService } from './links.service.js';

@Controller('links')
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @Post()
  async create(@Body() dto: CreateShortLinkDto) {
    const link = await this.linksService.create(dto);

    return {
      code: link.code,
      originalUrl: link.originalUrl,
      createdAt: link.createdAt,
    };
  }

  @Get(':code')
  async redirect(@Param('code') code: string, @Res() response: Response): Promise<void> {
    const link = await this.linksService.findActiveByCode(code);
    await this.linksService.registerClick(link.id);
    response.redirect(HttpStatus.FOUND, link.originalUrl);
  }
}
