import { IsInt, Max, Min } from 'class-validator';

export class CreateClaimDto {
  @IsInt()
  @Min(1)
  @Max(100)
  quantity!: number;
}
