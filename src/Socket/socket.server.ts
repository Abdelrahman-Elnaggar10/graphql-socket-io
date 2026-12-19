import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import chatService from '../Modules/Chat/chat.service.js'
import { registerChatGateway } from './chat.gateway.js'
import { setIO } from './socket.emitter.js'
import { socketAuthentication } from './socket.middleware.js'

export const initSocket = (httpServer: HttpServer) => {
    const io = new Server(httpServer, { cors: { origin: '*' } })

    setIO(io)

    io.use(socketAuthentication)

    io.on('connection', async (socket) => {
        registerChatGateway(socket)

        socket.join(`user:${String(socket.data.user._id)}`)

        const chatIds = await chatService.getMyChatIds(socket.data.user)
        chatIds.forEach((chatId) => socket.join(`chat:${String(chatId)}`))
    })

    return io
}
