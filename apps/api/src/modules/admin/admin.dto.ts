import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsISO8601,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  MinLength
} from "class-validator";

export enum AdminResourceType {
  pages = "pages",
  news = "news",
  events = "events",
  resources = "resources",
  services = "services",
  faq = "faq"
}

export enum AdminPublicationStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED"
}

export class UpsertContentDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug?: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  summary!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  @MaxLength(20_000)
  body!: string;

  @ApiProperty({ enum: AdminPublicationStatus })
  @IsEnum(AdminPublicationStatus)
  status!: AdminPublicationStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(180)
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(180)
  audience?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(240)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  startsAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ require_tld: false })
  accessUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number;
}
