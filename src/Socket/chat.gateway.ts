import type { Socket } from 'socket.io'
import { AppException } from '../Common/Utils/Errors/app.error.js'
import chatService from '../Modules/Chat/chat.service.js'
import { sendMessageDto } from '../Modules/Chat/chat.dto.js'

type Acknowledgement = (response: unknown) => void

export const registerChatGateway = (socket: Socket) => {
    socket.on('message:send', async (payload: unknown, ack?: Acknowledgement) => {
        try {
            const body = typeof payload === 'object' && payload ? (payload as Record<string, unknown>) : {}
            const data = await chatService.sendMessage(socket.data.user, sendMessageDto(body))

            if (typeof ack === 'function') ack({ success: true, data })
        } catch (error) {
            const message = error instanceof AppException ? error.message : 'Internal server error'
            const code = error instanceof AppException ? error.code : 'INTERNAL_ERROR'
            const details = error instanceof AppException ? error.details : null

            if (typeof ack === 'function') ack({ success: false, message, code, details })
        }
    })
}
