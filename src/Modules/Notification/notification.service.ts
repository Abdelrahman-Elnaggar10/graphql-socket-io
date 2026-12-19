import type { ICreateNotificationPayload, IUserDocument } from '../../Common/Types/interfaces.types.js'
import { ForbiddenException, NotFoundException } from '../../Common/Utils/Errors/exceptions.error.js'
import NotificationRepository from '../../DB/Repositories/notification.repository.js'
import { emitToUser } from '../../Socket/socket.emitter.js'
import type { IPaginationDto } from '../Post/post.dto.js'

class NotificationService {
    private notificationRepo = new NotificationRepository()

    private getMyNotificationOrFail = async (me: IUserDocument, id: string) => {
        const notification = await this.notificationRepo.findDocumentById({ id })
        if (!notification) throw new NotFoundException('Notification not found', null, 'NOTIFICATION_NOT_FOUND')

        if (!notification.recipientId.equals(me._id)) {
            throw new ForbiddenException('You can only manage your own notifications', null, 'NOT_NOTIFICATION_OWNER')
        }

        return notification
    }

    createNotification = async (payload: ICreateNotificationPayload) => {
        if (payload.recipientId.equals(payload.senderId)) return null

        const notification = await this.notificationRepo.createDocument(payload)

        emitToUser(String(payload.recipientId), 'notification:new', { notification })

        return notification
    }

    getMyNotifications = async (me: IUserDocument, { page, limit }: IPaginationDto) => {
        const [notifications, total, unreadCount] = await Promise.all([
            this.notificationRepo.findUserNotifications({ recipientId: me._id, page, limit }),
            this.notificationRepo.countUserNotifications(me._id),
            this.notificationRepo.countUnread(me._id),
        ])

        return { notifications, unreadCount, total, page, limit }
    }

    markAsRead = async (me: IUserDocument, id: string) => {
        const notification = await this.getMyNotificationOrFail(me, id)

        return this.notificationRepo.updateDocumentById({ id: notification._id, update: { isRead: true } })
    }

    markAllAsRead = async (me: IUserDocument) => {
        const result = await this.notificationRepo.markAllAsRead(me._id)
        return { updatedCount: result.modifiedCount }
    }

    deleteNotification = async (me: IUserDocument, id: string) => {
        const notification = await this.getMyNotificationOrFail(me, id)

        await this.notificationRepo.deleteDocumentById(notification._id)
    }
}

export default new NotificationService()
