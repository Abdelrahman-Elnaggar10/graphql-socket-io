import { Types } from 'mongoose'
import type { INotification } from '../../Common/Types/interfaces.types.js'
import notificationModel from '../models/notification.model.js'
import BaseRepository from './base.repsitory.js'

export default class NotificationRepository extends BaseRepository<INotification> {
    constructor() {
        super(notificationModel)
    }

    findUserNotifications({ recipientId, page, limit }: { recipientId: Types.ObjectId; page: number; limit: number }) {
        return this.model
            .find({ recipientId })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('senderId', 'firstName lastName profilePicture')
            .lean()
    }

    countUserNotifications(recipientId: Types.ObjectId) {
        return this.model.countDocuments({ recipientId })
    }

    countUnread(recipientId: Types.ObjectId) {
        return this.model.countDocuments({ recipientId, isRead: false })
    }

    markAllAsRead(recipientId: Types.ObjectId) {
        return this.model.updateMany({ recipientId, isRead: false }, { isRead: true })
    }
}
