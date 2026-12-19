import mongoose, { Schema } from 'mongoose'
import { notificationTypeEnum } from '../../Common/Types/enum.js'
import type { INotification } from '../../Common/Types/interfaces.types.js'

const notificationSchema = new Schema<INotification>(
    {
        recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: String, enum: Object.values(notificationTypeEnum), required: true },
        targetId: { type: Schema.Types.ObjectId, required: true, index: true },
        postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
        isRead: { type: Boolean, default: false },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
)

const notificationModel = mongoose.models.Notification || mongoose.model<INotification>('Notification', notificationSchema)

export default notificationModel as mongoose.Model<INotification>
