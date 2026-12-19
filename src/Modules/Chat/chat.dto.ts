import { isValidObjectId } from 'mongoose'
import { BadRequestException } from '../../Common/Utils/Errors/exceptions.error.js'

type Body = Record<string, unknown>

const throwIfErrors = (errors: string[]) => {
    if (errors.length) throw new BadRequestException('Validation failed', errors, 'VALIDATION_ERROR')
}

const optionalString = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

export interface ISendMessageDto {
    chatId?: string
    to?: string
    content: string
}

export const sendMessageDto = (body: Body = {}): ISendMessageDto => {
    const errors: string[] = []
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const chatId = optionalString(body.chatId)
    const to = optionalString(body.to)

    if (!content) errors.push('content is required')
    else if (content.length > 2000) errors.push('content must be at most 2000 characters')

    if (!chatId && !to) errors.push('chatId or to is required')
    if (chatId && to) errors.push('send either chatId or to, not both')
    if (chatId && !isValidObjectId(chatId)) errors.push('chatId is not a valid id')
    if (to && !isValidObjectId(to)) errors.push('to is not a valid id')
    throwIfErrors(errors)

    return { chatId, to, content }
}

export interface ICreateGroupDto {
    name: string
    participants: string[]
}

export const createGroupDto = (body: Body = {}): ICreateGroupDto => {
    const errors: string[] = []
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const participants = Array.isArray(body.participants) ? body.participants : []

    if (name.length < 2 || name.length > 60) errors.push('name must be between 2 and 60 characters')

    const validIds = participants.filter((id): id is string => typeof id === 'string' && isValidObjectId(id))
    if (validIds.length !== participants.length) errors.push('participants must be a list of valid user ids')
    if (new Set(validIds).size < 2) errors.push('a group needs at least 2 other members')
    throwIfErrors(errors)

    return { name, participants: validIds }
}

export interface IMessagesQueryDto {
    limit: number
}

export const messagesQueryDto = (query: Record<string, unknown> = {}): IMessagesQueryDto => {
    const limit = Math.min(Math.max(parseInt(String(query.limit)) || 50, 1), 100)

    return { limit }
}
