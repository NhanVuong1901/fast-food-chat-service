import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  id!: string;
  @IsString()
  @IsNotEmpty()
  text!: string;
  @IsInt()
  @Min(0)
  at!: number;
  @IsString()
  @IsNotEmpty()
  from!: string;
}
