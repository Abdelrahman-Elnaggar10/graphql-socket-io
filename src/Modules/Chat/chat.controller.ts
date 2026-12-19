import { Router } from 'express'
import type { Response } from 'express'
import type { IRequest } from '../../Common/Types/interfaces.types.js'
import { authentication } from '../../Middlewares/authentication.middleware.js'
import { createGroupDto, messagesQueryDto, sendMessageDto } from './chat.dto.js'
import chatService from './chat.service.js'

const chatController = Router()

chatController.use(authentication)

chatController.get('/', async (req: IRequest, res: Response) => {
    const chats = await chatService.getMyChats(req.user!)
    res.json({ message: 'Chats fetched successfully', data: { chats } })
})

chatController.post('/group', async (req: IRequest, res: Response) => {
    const chat = await chatService.createGroup(req.user!, createGroupDto(req.body))
    res.status(201).json({ message: 'Group created successfully', data: { chat } })
})

chatController.post('/messages', async (req: IRequest, res: Response) => {
    const data = await chatService.sendMessage(req.user!, sendMessageDto(req.body))
    res.status(201).json({ message: 'Message sent successfully', data })
})

chatController.get('/:id/messages', async (req: IRequest, res: Response) => {
    const { limit } = messagesQueryDto(req.query)
    const data = await chatService.getChatMessages(req.user!, String(req.params.id), limit)
    res.json({ message: 'Messages fetched successfully', data })
})

export default chatController
