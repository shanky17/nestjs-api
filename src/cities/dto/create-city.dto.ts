import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCityDto {
  @IsString()
  @IsNotEmpty()
  city_name: string;

  @IsOptional()
  city_description: string;
}
