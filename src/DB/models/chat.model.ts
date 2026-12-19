import mongoose, { Schema } from 'mongoose'
import type { IChat, IChatMessage } from '../../Common/Types/interfaces.types.js'

const messageSchema = new Schema<IChatMessage>(
    {
        senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        content: { type: String, required: true, trim: true, maxlength: 2000 },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
)

const chatSchema = new Schema<IChat>(
    {
        participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
        isGroup: { type: Boolean, default: false },
        name: { type: String, trim: true, maxlength: 60 },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        messages: [messageSchema],
    },
    { timestamps: true }
)

chatSchema.index({ participants: 1 })

const chatModel = mongoose.models.Chat || mongoose.model<IChat>('Chat', chatSchema)

export default chatModel as mongoose.Model<IChat>
