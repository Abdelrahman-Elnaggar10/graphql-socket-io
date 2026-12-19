import tokenService from '../Common/Services/token.service.js'
import { tokenTypeEnum } from '../Common/Types/enum.js'
import type { IUserDocument } from '../Common/Types/interfaces.types.js'
import UserRepository from '../DB/Repositories/user.repository.js'

export type IGraphQLContext = {
    user: IUserDocument | null
    getUser: (id: string) => Promise<Record<string, any> | null>
}

const userRepo = new UserRepository()

export const buildContext = async (authorization?: string): Promise<IGraphQLContext> => {
    const [scheme, token] = (authorization || '').split(' ')

    let user: IUserDocument | null = null

    if (scheme === 'Bearer' && token) {
        try {
            const decoded = await tokenService.decodeToken({ token, tokenType: tokenTypeEnum.ACCESS })
            user = decoded.user
        } catch {
            user = null
        }
    }

    const usersCache = new Map<string, Promise<Record<string, any> | null>>()

    const getUser = (id: string) => {
        if (!usersCache.has(id)) {
            const query = userRepo.findDocumentById({ id, projection: 'firstName lastName profilePicture privacy' })
            usersCache.set(id, query.lean().exec() as unknown as Promise<Record<string, any> | null>)
        }

        return usersCache.get(id) as Promise<Record<string, any> | null>
    }

    return { user, getUser }
}
