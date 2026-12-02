import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  NotFoundException,
  Post,
  ValidationPipe
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { randomUUID } from "node:crypto";
import { AssistantChatDto } from "./assistant.dto.js";
import { AssistantService } from "./assistant.service.js";

const chatValidationPipe = new ValidationPipe({
  expectedType: AssistantChatDto,
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true
});

function assertAssistantEnabled(): void {
  if (process.env.ASSISTANT_ENABLED !== "true") {
    throw new NotFoundException();
  }
}

@ApiTags("assistant")
@Controller("assistant")
export class AssistantController {
  constructor(@Inject(AssistantService) private readonly assistant: AssistantService) {}

  @Get("status")
  @ApiOperation({ summary: "Estado de disponibilidad y horario en vivo de BiblioGuía UAM" })
  status() {
    assertAssistantEnabled();
    return { data: this.assistant.getStatus() };
  }

  @Post("chat")
  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @ApiOperation({ summary: "Consulta interactiva a BiblioGuía UAM con herramientas verificadas" })
  async chat(
    @Body(chatValidationPipe) body: AssistantChatDto,
    @Headers("x-correlation-id") correlationHeader?: string
  ) {
    assertAssistantEnabled();
    const correlationId = correlationHeader?.trim() || randomUUID();
    const data = await this.assistant.chat(body, correlationId);
    return { data };
  }
}
