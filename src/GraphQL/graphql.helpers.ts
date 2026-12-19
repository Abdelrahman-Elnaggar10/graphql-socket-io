import { GraphQLError, GraphQLInt, GraphQLList, GraphQLNonNull } from 'graphql'
import type { GraphQLOutputType } from 'graphql'
import type { IUserDocument } from '../Common/Types/interfaces.types.js'
import { AppException } from '../Common/Utils/Errors/app.error.js'
import type { IGraphQLContext } from './graphql.context.js'

export type PaginationArgs = { page?: number; limit?: number }

export const paginationArgs = {
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
}

export const listOf = (type: GraphQLOutputType) => new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(type)))

export const toId = (field: string) => (source: Record<string, any>) => {
    const value = source[field]
    if (value === null || value === undefined) return null
    return String(value._id ?? value)
}

export const toDate = (field: string) => (source: Record<string, any>) => {
    const value = source[field]
    return value instanceof Date ? value.toISOString() : value
}

export const resolver =
    <TArgs = Record<string, any>>(handler: (args: TArgs, user: IUserDocument, context: IGraphQLContext) => unknown) =>
    async (_source: unknown, args: TArgs, context: IGraphQLContext) => {
        if (!context.user) {
            throw new GraphQLError('Unauthorized', { extensions: { code: 'UNAUTHORIZED', statusCode: 401 } })
        }

        try {
            return await handler(args, context.user, context)
        } catch (error) {
            if (error instanceof AppException) {
                throw new GraphQLError(error.message, {
                    extensions: { code: error.code, statusCode: error.statusCode, details: error.details },
                })
            }

            throw error
        }
    }
