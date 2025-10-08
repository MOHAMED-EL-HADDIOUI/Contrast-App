import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SupportService } from './support.service';
import { CreateTicketDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SupportAgentGuard } from '../guards/admin.guard';

@Controller('admin/support')
@UseGuards(JwtAuthGuard, SupportAgentGuard)
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get('tickets')
  async getSupportTickets() {
    return this.supportService.getSupportTickets();
  }

  @Post('tickets')
  async createTicket(@Body() ticketDto: CreateTicketDto) {
    return this.supportService.createTicket(ticketDto);
  }
}
