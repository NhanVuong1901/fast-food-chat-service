import { Injectable } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, WebSocket } from 'ws';
import { ChatMsg, ChatService } from './chat.service';
import AuthMsClient from 'src/auth-ms.client';
import { REQUIRE_AUTH } from 'src/constants';
import { firstValueFrom } from 'rxjs';
import { randomUUID } from 'crypto';
import { URL } from 'url';

type ClientMeta = { name: string; userId?: string; email?: string };

@WebSocketGateway({ path: '/chat' })
@Injectable()
export class ChatGateway {
  @WebSocketServer() server: Server;
  private metas = new WeakMap<WebSocket, ClientMeta>();

  constructor(
    private chat: ChatService,
    private auth: AuthMsClient,
  ) {}

  async handleConnection(client: WebSocket, req: any) {
    const recent = await this.chat.recent();

    const u = new URL(req.url, 'http://localhost');
    // ws://localhost:7777/chat?name=admin&token=<token>
    const name = (u.searchParams.get('name') || 'guess').substring(0, 32);
    const token = u.searchParams.get('token') || '';

    const meta: ClientMeta = { name };

    if (REQUIRE_AUTH && token) {
      try {
        const payload = await firstValueFrom(this.auth.sendVerify(token));
        meta.userId = payload.sub;
        meta.email = payload.email;
      } catch {
        client.close(1008, 'Invalid token');
        return;
      }
    } else if (REQUIRE_AUTH && !token) {
      client.close(1008, 'Token is required');
      return;
    }

    this.metas.set(client, meta);

    client.send(
      JSON.stringify({
        type: 'Websocket is connected successfully',
        you: meta,
        chat_history: recent,
      }),
    );

    client.on('message', async (buf) => {
      // gửi typing
      const trimmed = (typeof buf === 'string' ? buf : buf.toString()).trim();
      let parsed: any;
      if (!trimmed) return;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = null;
      }
      if (parsed && parsed.type === 'typing') {
        this.broadcast(
          {
            type: 'chat.typing',
            from: meta.email || meta.name,
            isTyping: !!parsed.isTyping,
          },
          client,
        );
        return;
      }

      // gửi tin nhắn
      const text = (typeof buf === 'string' ? buf : buf.toString()).trim();
      if (!text) return;
      const m: ChatMsg = {
        id: randomUUID(),
        text,
        at: Date.now(),
        from: meta.userId ? meta.email || meta.name : meta.name,
      };

      await this.chat.add(m);
      this.broadcast({ type: 'chat.new', msg: m });
    });
  }

  handleDisconnect(client: WebSocket) {
    this.metas.delete(client);
  }

  private broadcast(data: any, except?: WebSocket) {
    const s = JSON.stringify(data);
    this.server.clients.forEach((c) => {
      if (c !== except && c.readyState === 1) c.send(s);
    });
  }
}
