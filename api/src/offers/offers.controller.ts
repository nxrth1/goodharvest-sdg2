import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateClaimDto } from './dto/create-claim.dto';
import { CreateOfferDto } from './dto/create-offer.dto';
import { OffersService } from './offers.service';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@Controller()
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Get('offers')
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
  ) {
    return this.offersService.findAll(search?.trim(), category?.trim());
  }

  @Get('impact')
  impact() {
    return this.offersService.impact();
  }

  @Get('offers/mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() request: AuthenticatedRequest) {
    return this.offersService.findMine(request.user.id);
  }

  @Get('claims/mine')
  @UseGuards(JwtAuthGuard)
  findMyClaims(@Req() request: AuthenticatedRequest) {
    return this.offersService.findMyClaims(request.user.id);
  }

  @Post('offers')
  @UseGuards(JwtAuthGuard)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateOfferDto,
  ) {
    return this.offersService.create(request.user.id, dto);
  }

  @Post('offers/:id/claims')
  @UseGuards(JwtAuthGuard)
  claim(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) offerId: number,
    @Body() dto: CreateClaimDto,
  ) {
    return this.offersService.claim(request.user.id, offerId, dto);
  }
}
