import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import AuthMsClient from 'src/auth-ms.client';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './entities/chat-entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Message.name, schema: MessageSchema }]),
  ],
  providers: [ChatService, ChatGateway, AuthMsClient],
  controllers: [ChatController],
  exports: [ChatGateway],
})
export class ChatModule {}
