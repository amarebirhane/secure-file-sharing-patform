import { Controller, Get, Delete, Param } from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator'; // Custom decorator
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('metrics')
  getMetrics() {
    return this.adminService.getMetrics(); // Users, storage, etc.
  }

  @Delete('users/:id')
  suspendUser(@Param('id') id: number) {
    return this.adminService.suspendUser(id);
  }

  @Get('logs/export')
  exportLogs() {
    // Generate CSV, return stream
  }
}