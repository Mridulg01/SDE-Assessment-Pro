import { IsString, IsNotEmpty, MinLength, MaxLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../users/user-role.enum';

export class AuthCredentialsDto {
  @ApiProperty({
    example: 'john_doe',
    description: 'Unique username (4–20 characters)',
    minLength: 4,
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(20)
  username: string;

  @ApiProperty({
    example: 'Str0ng!Pass',
    description: 'Password (8–32 characters)',
    minLength: 8,
    maxLength: 32,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(32)
  password: string;

  @ApiPropertyOptional({
    enum: UserRole,
    example: UserRole.USER,
    description: 'Role to assign (defaults to "user"). Use "admin" to create an admin account.',
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
