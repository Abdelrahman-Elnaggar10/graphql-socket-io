import { Types } from 'mongoose'
import type { IChatDocument, IUserDocument } from '../../Common/Types/interfaces.types.js'
import {
    BadRequestException,
    ForbiddenException,
    NotFoundException,
} from '../../Common/Utils/Errors/exceptions.error.js'
import ChatRepository from '../../DB/Repositories/chat.repository.js'
import UserRepository from '../../DB/Repositories/user.repository.js'
import { emitToChat, emitToUser, joinUsersToChat } from '../../Socket/socket.emitter.js'
import type { ICreateGroupDto, ISendMessageDto } from './chat.dto.js'

class ChatService {
    private chatRepo = new ChatRepository()
    private userRepo = new UserRepository()

    private assertParticipant = (participants: Types.ObjectId[], me: IUserDocument) => {
        if (!participants.some((participantId) => participantId.equals(me._id))) {
            throw new ForbiddenException('You are not a member of this chat', null, 'NOT_CHAT_MEMBER')
        }
    }

    private getOrCreateDirectChat = async (me: IUserDocument, userId: string) => {
        if (String(me._id) === userId) throw new BadRequestException('You cannot chat with yourself', null, 'INVALID_ACTION')

        const other = await this.userRepo.findDocumentById({ id: userId, projection: '_id isEmailVerified' })
        if (!other || !other.isEmailVerified) throw new NotFoundException('User not found', null, 'USER_NOT_FOUND')

        const existingChat = await this.chatRepo.findDirectChat(me._id, other._id)
        if (existingChat) return existingChat as IChatDocument

        const chat = await this.chatRepo.createDocument({
            participants: [me._id, other._id],
            isGroup: false,
            createdBy: me._id,
        })

        joinUsersToChat([String(me._id), String(other._id)], String(chat._id))

        return chat
    }

    getMyChatIds = async (me: IUserDocument) => {
        return this.chatRepo.findChatIdsByUser(me._id)
    }

    getMyChats = async (me: IUserDocument) => {
        return this.chatRepo.findUserChats(me._id)
    }

    getChatMessages = async (me: IUserDocument, chatId: string, limit: number) => {
        const chat = await this.chatRepo.findChatWithMessages(chatId, limit)
        if (!chat) throw new NotFoundException('Chat not found', null, 'CHAT_NOT_FOUND')

        this.assertParticipant(chat.participants, me)

        return { chatId: chat._id, isGroup: chat.isGroup, name: chat.name, messages: chat.messages }
    }

    createGroup = async (me: IUserDocument, { name, participants }: ICreateGroupDto) => {
        const memberIds = [...new Set(participants)]
            .filter((id) => id !== String(me._id))
            .map((id) => new Types.ObjectId(id))

        if (memberIds.length < 2) {
            throw new BadRequestException('A group needs at least 2 other members', null, 'NOT_ENOUGH_MEMBERS')
        }

        const existingIds = await this.userRepo.findVerifiedUserIds(memberIds)
        if (existingIds.length !== memberIds.length) {
            throw new BadRequestException('Some users were not found', null, 'USERS_NOT_FOUND')
        }

        const chat = await this.chatRepo.createDocument({
            participants: [me._id, ...memberIds],
            isGroup: true,
            name,
            createdBy: me._id,
        })

        const members = chat.participants.map((participantId) => String(participantId))

        joinUsersToChat(members, String(chat._id))
        members.forEach((memberId) => emitToUser(memberId, 'chat:created', { chat }))

        return chat
    }

    sendMessage = async (me: IUserDocument, { chatId, to, content }: ISendMessageDto) => {
        let chat: IChatDocument

        if (chatId) {
            const foundChat = await this.chatRepo.findDocumentById({ id: chatId, projection: 'participants isGroup name' })
            if (!foundChat) throw new NotFoundException('Chat not found', null, 'CHAT_NOT_FOUND')

            this.assertParticipant(foundChat.participants, me)
            chat = foundChat as IChatDocument
        } else {
            chat = await this.getOrCreateDirectChat(me, to as string)
        }

        const updatedChat = await this.chatRepo.addMessage(chat._id, me._id, content)
        const lastMessage = updatedChat?.messages[updatedChat.messages.length - 1]

        const payload = {
            chatId: chat._id,
            isGroup: chat.isGroup,
            message: {
                _id: lastMessage?._id,
                senderId: lastMessage?.senderId,
                content: lastMessage?.content,
                createdAt: lastMessage?.createdAt,
            },
        }

        emitToChat(String(chat._id), 'message:new', payload)

        return payload
    }
}

export default new ChatService()
