import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../users/user-role.enum';

describe('AuthService', () => {
  let service: AuthService;
  let usersService;
  let jwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findByUsername: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  describe('signUp', () => {
    it('should call usersService.create and return a user', async () => {
      const dto = { username: 'test', password: 'password', role: UserRole.USER };
      usersService.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.signUp(dto);
      expect(usersService.create).toHaveBeenCalledWith('test', 'password', UserRole.USER);
      expect(result.username).toEqual('test');
    });
  });

  describe('signIn', () => {
    it('should return an access token if credentials are valid', async () => {
      const user = { id: '1', username: 'test', passwordHash: 'hashed', role: UserRole.ADMIN };
      usersService.findByUsername.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));
      jwtService.sign.mockReturnValue('token');

      const result = await service.signIn({ username: 'test', password: 'password' });
      expect(result).toEqual({ accessToken: 'token' });
      expect(jwtService.sign).toHaveBeenCalledWith({
        username: 'test',
        sub: '1',
        role: UserRole.ADMIN,
      });
    });

    it('should throw UnauthorizedException if password incorrect', async () => {
      usersService.findByUsername.mockResolvedValue({ passwordHash: 'hashed' });
      jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));

      await expect(service.signIn({ username: 'test', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
    });
  });
});
