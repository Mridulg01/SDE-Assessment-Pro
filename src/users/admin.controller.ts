import {
  Controller,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from './user-role.enum';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AdminController {
  constructor(private readonly usersService: UsersService) {}

  @Get('users')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[ADMIN ONLY] List all registered users',
    description:
      'Returns a list of all users in the system. Requires the `admin` role.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all users returned successfully.',
    type: [User],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden — admin role required.',
  })
  async getAllUsers(): Promise<User[]> {
    return this.usersService.findAll();
  }
}
