import mongoose, { Schema } from 'mongoose'
import type { IComment } from '../../Common/Types/interfaces.types.js'

const commentSchema = new Schema<IComment>(
    {
        postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
        content: { type: String, required: true, trim: true, maxlength: 1000 },
        isEdited: { type: Boolean, default: false },
    },
    { timestamps: true }
)

commentSchema.pre('save', function () {
    if (!this.isNew && this.isModified('content')) this.isEdited = true
})

commentSchema.post('findOneAndDelete', async function (deletedComment) {
    if (!deletedComment) return

    const commentModel = mongoose.model('Comment')
    const notificationModel = mongoose.model('Notification')

    const deletedIds: unknown[] = [deletedComment._id]
    let currentIds: unknown[] = [deletedComment._id]

    while (currentIds.length) {
        currentIds = await commentModel.distinct('_id', { parentId: { $in: currentIds } })
        deletedIds.push(...currentIds)
    }

    await commentModel.deleteMany({ _id: { $in: deletedIds } })
    await notificationModel.deleteMany({ targetId: { $in: deletedIds } })
})

const commentModel = mongoose.models.Comment || mongoose.model<IComment>('Comment', commentSchema)

export default commentModel as mongoose.Model<IComment>
