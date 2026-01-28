import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Message, MessageDocument } from './entities/chat-entity';
import { Model } from 'mongoose';
import { CreateMessageDto } from './dto/create-message.dto';

export type ChatMsg = { id: string; text: string; at: number; from: string };

@Injectable()
export class ChatService {
  // private msgs: ChatMsg[] = [];
  // private cap!: 10;
  constructor(
    @InjectModel(Message.name) private model: Model<MessageDocument>,
  ) {}

  add(dto: CreateMessageDto) {
    // if (this.model.length > this.cap) this.model.();
    this.model.create(dto);
  }

  recent() {
    // return this.msgs;
    return this.model.find().sort({ at: -1 }).limit(10).lean();
  }
}
