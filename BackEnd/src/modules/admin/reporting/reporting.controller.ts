import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { CustomReportDto, ExportDataDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AnalystGuard } from '../guards/admin.guard';

@Controller('admin/reporting')
@UseGuards(JwtAuthGuard, AnalystGuard)
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Post('custom-report')
  async generateCustomReport(@Body() reportDto: CustomReportDto) {
    return this.reportingService.generateCustomReport(reportDto);
  }

  @Post('export')
  async exportData(@Body() exportDto: ExportDataDto) {
    return this.reportingService.exportData(exportDto);
  }
}
