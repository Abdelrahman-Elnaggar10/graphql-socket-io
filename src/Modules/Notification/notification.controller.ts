import { Router } from 'express'
import type { Response } from 'express'
import type { IRequest } from '../../Common/Types/interfaces.types.js'
import { authentication } from '../../Middlewares/authentication.middleware.js'
import { paginationDto } from '../Post/post.dto.js'
import notificationService from './notification.service.js'

const notificationController = Router()

notificationController.use(authentication)

notificationController.get('/', async (req: IRequest, res: Response) => {
    const data = await notificationService.getMyNotifications(req.user!, paginationDto(req.query))
    res.json({ message: 'Notifications fetched successfully', data })
})

notificationController.patch('/read-all', async (req: IRequest, res: Response) => {
    const data = await notificationService.markAllAsRead(req.user!)
    res.json({ message: 'All notifications marked as read', data })
})

notificationController.patch('/:id/read', async (req: IRequest, res: Response) => {
    const notification = await notificationService.markAsRead(req.user!, String(req.params.id))
    res.json({ message: 'Notification marked as read', data: { notification } })
})

notificationController.delete('/:id', async (req: IRequest, res: Response) => {
    await notificationService.deleteNotification(req.user!, String(req.params.id))
    res.json({ message: 'Notification deleted successfully' })
})

export default notificationController
