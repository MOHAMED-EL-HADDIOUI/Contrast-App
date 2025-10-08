import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsArray, IsDateString, MinLength } from 'class-validator';
import { PoliticalView } from '@prisma/client';

export class UpdateProfileDto {
  @ApiProperty({ example: 'John', description: 'First name', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'Last name', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ example: 'johndoe', description: 'Username', required: false })
  @IsOptional()
  @IsString()
  @MinLength(3)
  username?: string;

  @ApiProperty({ example: '1990-01-01', description: 'Date of birth', required: false })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ example: 'New York, NY', description: 'Location', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ enum: PoliticalView, example: PoliticalView.LIBERAL, description: 'Political view', required: false })
  @IsOptional()
  @IsEnum(PoliticalView)
  politicalView?: PoliticalView;

  @ApiProperty({ example: ['technology', 'music', 'travel'], description: 'User interests', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @ApiProperty({ example: 'Software engineer with passion for AI', description: 'User background', required: false })
  @IsOptional()
  @IsString()
  background?: string;

  @ApiProperty({ example: 'I love connecting with people from different backgrounds', description: 'User bio', required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg', description: 'Profile image URL', required: false })
  @IsOptional()
  @IsString()
  profileImage?: string;
}
