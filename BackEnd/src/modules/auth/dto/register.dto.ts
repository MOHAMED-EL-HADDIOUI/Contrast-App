import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsDateString, IsEnum, IsOptional, IsArray } from 'class-validator';
import { PoliticalView } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'johndoe', description: 'Unique username' })
  @IsString()
  @MinLength(3)
  username: string;

  @ApiProperty({ example: 'password123', description: 'User password', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John', description: 'First name' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '1990-01-01', description: 'Date of birth' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ example: 'New York, NY', description: 'User location' })
  @IsString()
  location: string;

  @ApiProperty({ enum: PoliticalView, example: PoliticalView.LIBERAL, description: 'Political view' })
  @IsEnum(PoliticalView)
  politicalView: PoliticalView;

  @ApiProperty({ example: ['technology', 'music', 'travel'], description: 'User interests', required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  interests?: string[];

  @ApiProperty({ example: 'Software engineer with passion for AI', description: 'User background', required: false })
  @IsString()
  @IsOptional()
  background?: string;
}
