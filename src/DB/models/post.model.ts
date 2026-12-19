import mongoose, { Schema } from 'mongoose'
import type { IPost } from '../../Common/Types/interfaces.types.js'

const postSchema = new Schema<IPost>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        content: { type: String, required: true, trim: true, maxlength: 5000 },
        isEdited: { type: Boolean, default: false },
    },
    { timestamps: true }
)

postSchema.pre('save', function () {
    if (!this.isNew && this.isModified('content')) this.isEdited = true
})

postSchema.post('findOneAndDelete', async function (deletedPost) {
    if (!deletedPost) return

    const commentModel = mongoose.model('Comment')
    const notificationModel = mongoose.model('Notification')

    const commentIds = await commentModel.distinct('_id', { postId: deletedPost._id })

    await commentModel.deleteMany({ postId: deletedPost._id })
    await notificationModel.deleteMany({ $or: [{ postId: deletedPost._id }, { targetId: { $in: commentIds } }] })
})

const postModel = mongoose.models.Post || mongoose.model<IPost>('Post', postSchema)

export default postModel as mongoose.Model<IPost>
