import { BadRequestException } from '../../Common/Utils/Errors/exceptions.error.js'

type Body = Record<string, unknown>

// ---------- Update comment ----------
export interface ICommentDto {
    content: string
}

export const commentDto = (body: Body = {}): ICommentDto => {
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const errors: string[] = []

    if (!content) errors.push('content is required')
    else if (content.length > 1000) errors.push('content must be at most 1000 characters')

    if (errors.length) throw new BadRequestException('Validation failed', errors, 'VALIDATION_ERROR')

    return { content }
}

// ---------- Create comment / reply (parentId is optional) ----------
export interface ICreateCommentDto extends ICommentDto {
    parentId?: string
}

export const createCommentDto = (body: Body = {}): ICreateCommentDto => {
    const { content } = commentDto(body)

    if (body.parentId !== undefined && body.parentId !== null && typeof body.parentId !== 'string') {
        throw new BadRequestException('Validation failed', ['parentId must be a string'], 'VALIDATION_ERROR')
    }

    const parentId = typeof body.parentId === 'string' && body.parentId.trim() ? body.parentId.trim() : undefined

    return { content, parentId }
}
