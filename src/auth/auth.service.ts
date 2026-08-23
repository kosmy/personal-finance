import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { UsersService } from '../users/users.service';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from './strategies/jwt.strategy';

import type { User } from '../../generated/prisma/client';
import { RefreshDto } from './dto/refresh.dto';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import ms from 'ms';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';

export type AuthenticatedUser = Omit<User, 'passwordHash'>;

type TokenData = {
  userId: string;
  familyId: string;
};

type TokenResponse = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly logger: Logger,
  ) {}

  async signUp({ email, password, name }: SignUpDto) {
    const passwordHash = await argon2.hash(password);

    await this.usersService.create({
      email,
      passwordHash,
      name,
    });
  }

  async createRefreshToken({ userId, familyId }: TokenData) {
    const newRefreshToken = randomBytes(32).toString('hex');

    await this.prismaService.refreshToken.create({
      data: {
        userId,
        familyId,
        tokenHash: createHash('sha256').update(newRefreshToken).digest('hex'),
        expiresAt: new Date(
          Date.now() +
            ms(
              this.configService.get<ms.StringValue>('JWT_REFRESH_EXPIRES_IN')!,
            ),
        ),
      },
    });

    return newRefreshToken;
  }

  async createAccessToken(payload: TokenPayload) {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
    });
  }

  async signIn({ email, id, name }: AuthenticatedUser): Promise<TokenResponse> {
    this.logger.log('User signed in', { email, id, name });

    return {
      access_token: await this.createAccessToken({ userId: id, email }),
      refresh_token: await this.createRefreshToken({
        userId: id,
        familyId: randomUUID(),
      }),
    };
  }

  async revokeRefreshToken(tokenId: string) {
    return this.prismaService.refreshToken.updateMany({
      where: { id: tokenId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async refreshToken({ refreshToken }: RefreshDto): Promise<TokenResponse> {
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

    const token = await this.prismaService.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!token) {
      throw new UnauthorizedException();
    }

    if (token.revokedAt !== null) {
      this.logger.warn('Token reused', {
        userId: token.userId,
        familyId: token.familyId,
      });

      const { familyId } = token;
      await this.prismaService.refreshToken.updateMany({
        where: { familyId },
        data: { revokedAt: new Date() },
      });

      throw new UnauthorizedException();
    }

    if (token.expiresAt < new Date()) {
      this.logger.log('Token expired');
      await this.revokeRefreshToken(token.id);
      throw new UnauthorizedException();
    }

    const user = await this.usersService.findById(token.userId);

    if (!user) {
      throw new UnauthorizedException();
    }

    const result = await this.revokeRefreshToken(token.id);

    if (result.count !== 1) {
      this.logger.warn('Refresh token race lost', {
        userId: token.userId,
        familyId: token.familyId,
        tokenId: token.id,
      });
      throw new UnauthorizedException();
    }

    this.logger.log('Token updated');

    return {
      access_token: await this.createAccessToken({
        userId: token.userId,
        email: user.email,
      }),
      refresh_token: await this.createRefreshToken({
        userId: token.userId,
        familyId: token.familyId,
      }),
    };
  }

  async validateUser(data: SignInDto): Promise<AuthenticatedUser | null> {
    const user = await this.usersService.findByEmail(data.email);

    if (!user) {
      this.logger.warn('User not found');
      return null;
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      data.password,
    );

    if (!isPasswordValid) {
      this.logger.warn('Invalid password');
      throw new UnauthorizedException();
    }

    const { passwordHash, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }
}
