import type { Request } from 'express'
import type { JwtPayload, SignOptions, VerifyOptions } from 'jsonwebtoken'
import type { HydratedDocument, Types } from 'mongoose'
import { notificationTypeEnum, privacyEnum, providerEnum, roleEnum, tokenTypeEnum } from './enum.js'

export interface IUser {
    firstName: string
    lastName: string
    email: string
    password?: string
    phone?: string
    bio?: string
    profilePicture?: string
    role: roleEnum
    provider: providerEnum
    isEmailVerified: boolean
    privacy: privacyEnum
    followers: Types.ObjectId[]
    following: Types.ObjectId[]
    changeCredentialsTime?: Date
    createdAt?: Date
    updatedAt?: Date
}

export type IUserDocument = HydratedDocument<IUser>

export interface IGenerateTokenPayload {
    payload?: object
    secret?: string
    options?: SignOptions
}

export interface IVerifyTokenPayload {
    token: string
    secret?: string
    options?: VerifyOptions
}

export interface ITokenData extends JwtPayload {
    _id: string
    role: roleEnum
}

export type IVerifyTokenResponse = ITokenData

export interface IDecodeTokenPayload {
    token: string
    tokenType: tokenTypeEnum
}

export interface ISignatures {
    access: string
    refresh: string
}

export interface ISignaturePayload {
    role: string
    tokenType: tokenTypeEnum
}

export interface IRequest extends Request {
    user?: IUserDocument
    tokenData?: ITokenData
}

export interface IPost {
    userId: Types.ObjectId
    content: string
    isEdited?: boolean
    createdAt?: Date
    updatedAt?: Date
}

export type IPostDocument = HydratedDocument<IPost>

export interface IComment {
    postId: Types.ObjectId
    userId: Types.ObjectId
    parentId?: Types.ObjectId | null
    content: string
    isEdited?: boolean
    createdAt?: Date
    updatedAt?: Date
}

export type ICommentDocument = HydratedDocument<IComment>

export interface INotification {
    recipientId: Types.ObjectId
    senderId: Types.ObjectId
    type: notificationTypeEnum
    targetId: Types.ObjectId
    postId: Types.ObjectId
    isRead: boolean
    createdAt?: Date
}

export type INotificationDocument = HydratedDocument<INotification>

export interface ICreateNotificationPayload {
    recipientId: Types.ObjectId
    senderId: Types.ObjectId
    type: notificationTypeEnum
    targetId: Types.ObjectId
    postId: Types.ObjectId
}

export interface IChatMessage {
    _id?: Types.ObjectId
    senderId: Types.ObjectId
    content: string
    createdAt?: Date
}

export interface IChat {
    participants: Types.ObjectId[]
    isGroup: boolean
    name?: string
    createdBy: Types.ObjectId
    messages: IChatMessage[]
    createdAt?: Date
    updatedAt?: Date
}

export type IChatDocument = HydratedDocument<IChat>
