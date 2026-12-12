import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/\S/)
  name?: string;

  @IsOptional()
  @IsIn(['IDR', 'USD'])
  preferredCurrency?: string;

  @IsOptional()
  @IsIn(['dark', 'light', 'system'])
  appearanceTheme?: string;
}
