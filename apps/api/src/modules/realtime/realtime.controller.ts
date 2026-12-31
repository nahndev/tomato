import { Controller, type MessageEvent, Query, Sse } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { type Observable, takeUntil } from 'rxjs';
import type { SessionUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { SessionsService } from '../sessions/sessions.service';
import { RealtimeQueryDto } from './dto/realtime-query.dto';
import { RealtimeService } from './realtime.service';

@ApiTags('realtime')
@Controller('realtime')
export class RealtimeController {
  constructor(
    private readonly realtimeService: RealtimeService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Sse()
  @ApiOperation({ summary: 'Stream the events of the given rooms (server-sent events)' })
  stream(@Query() { rooms }: RealtimeQueryDto, @CurrentUser() { sessionId }: SessionUser): Observable<MessageEvent> {
    return this.realtimeService.stream(rooms).pipe(takeUntil(this.sessionsService.watchEnd(sessionId)));
  }
}
