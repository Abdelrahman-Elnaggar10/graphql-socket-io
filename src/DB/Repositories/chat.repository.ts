import { Types } from 'mongoose'
import type { IChat, IChatDocument } from '../../Common/Types/interfaces.types.js'
import chatModel from '../models/chat.model.js'
import BaseRepository from './base.repsitory.js'

export default class ChatRepository extends BaseRepository<IChat> {
    constructor() {
        super(chatModel)
    }

    findDirectChat(firstUserId: Types.ObjectId, secondUserId: Types.ObjectId) {
        return this.model.findOne({ isGroup: false, participants: { $all: [firstUserId, secondUserId], $size: 2 } })
    }

    findUserChats(userId: Types.ObjectId) {
        return this.model
            .find({ participants: userId }, { messages: { $slice: -1 } } as any)
            .sort({ updatedAt: -1 })
            .lean()
    }

    async findChatIdsByUser(userId: Types.ObjectId): Promise<Types.ObjectId[]> {
        return (await this.model.distinct('_id', { participants: userId })) as Types.ObjectId[]
    }

    findChatWithMessages(chatId: string, limit: number) {
        const projection = { participants: 1, isGroup: 1, name: 1, messages: { $slice: -limit } } as any
        return this.findDocumentById({ id: chatId, projection }).lean()
    }

    async addMessage(chatId: Types.ObjectId, senderId: Types.ObjectId, content: string) {
        const chat = await this.model.findByIdAndUpdate(chatId, { $push: { messages: { senderId, content } } }, { new: true })
        return chat as unknown as IChatDocument | null
    }
}
