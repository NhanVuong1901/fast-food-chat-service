import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true }) id!: string;
  @Prop({ required: true }) text!: string;
  @Prop({ required: true }) at!: number;
  @Prop({ required: true }) from!: string;
}
export const MessageSchema = SchemaFactory.createForClass(Message);

MessageSchema.index({ at: -1 });
