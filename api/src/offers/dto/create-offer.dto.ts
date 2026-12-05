import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateOfferDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(40)
  category!: string;

  @IsInt()
  @Min(1)
  @Max(500)
  quantity!: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  unit?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(160)
  pickupLocation!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  pickupWindow!: string;

  @IsDateString()
  expiresAt!: string;
}
