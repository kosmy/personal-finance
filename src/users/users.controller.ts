import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Patch,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { TokenPayload } from '../auth/strategies/jwt.strategy';
import { UpdateUserDto } from '../auth/dto/update-user';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getUser(@Request() req: { user: TokenPayload }) {
    const user = await this.usersService.findById(req.user.userId);
    if (user === null) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }

  @Patch('me')
  async updateUser(
    @Request() req: { user: TokenPayload },
    @Body() data: UpdateUserDto,
  ) {
    const user = await this.usersService.update(req.user.userId, data);

    const { passwordHash, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }
}
