import { Types } from 'mongoose'
import type { IComment } from '../../Common/Types/interfaces.types.js'
import commentModel from '../models/comment.model.js'
import BaseRepository from './base.repsitory.js'

export default class CommentRepository extends BaseRepository<IComment> {
    constructor() {
        super(commentModel)
    }

    findPostComments({ postId, page, limit }: { postId: Types.ObjectId; page: number; limit: number }) {
        return this.model
            .find({ postId, parentId: null })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean()
    }

    countPostComments(postId: Types.ObjectId) {
        return this.model.countDocuments({ postId, parentId: null })
    }

    findReplies({ parentId, page, limit }: { parentId: Types.ObjectId; page: number; limit: number }) {
        return this.model
            .find({ parentId })
            .sort({ createdAt: 1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean()
    }

    countReplies(parentId: Types.ObjectId) {
        return this.model.countDocuments({ parentId })
    }
}
