import type { Server } from 'socket.io'

let io: Server | undefined

export const setIO = (server: Server) => {
    io = server
}

export const emitToUser = (userId: string, event: string, data: unknown) => {
    io?.to(`user:${userId}`).emit(event, data)
}

export const emitToChat = (chatId: string, event: string, data: unknown) => {
    io?.to(`chat:${chatId}`).emit(event, data)
}

export const joinUsersToChat = (userIds: string[], chatId: string) => {
    userIds.forEach((userId) => io?.in(`user:${userId}`).socketsJoin(`chat:${chatId}`))
}
