import type { Socket } from 'socket.io'
import tokenService from '../Common/Services/token.service.js'
import { tokenTypeEnum } from '../Common/Types/enum.js'

export const socketAuthentication = async (socket: Socket, next: (error?: Error) => void) => {
    try {
        const authToken = socket.handshake.auth?.token
        const headerToken = (socket.handshake.headers.authorization || '').split(' ')[1]
        const token = typeof authToken === 'string' && authToken ? authToken : headerToken

        if (!token) return next(new Error('UNAUTHORIZED'))

        const { user } = await tokenService.decodeToken({ token, tokenType: tokenTypeEnum.ACCESS })

        socket.data.user = user
        next()
    } catch {
        next(new Error('UNAUTHORIZED'))
    }
}
