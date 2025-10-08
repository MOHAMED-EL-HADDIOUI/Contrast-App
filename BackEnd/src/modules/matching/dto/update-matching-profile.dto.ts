import { PartialType } from '@nestjs/swagger';
import { CreateMatchingProfileDto } from './create-matching-profile.dto';

export class UpdateMatchingProfileDto extends PartialType(CreateMatchingProfileDto) {}
