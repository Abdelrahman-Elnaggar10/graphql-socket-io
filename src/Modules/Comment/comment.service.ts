import { notificationTypeEnum } from '../../Common/Types/enum.js'
import type { ICommentDocument, IPostDocument, IUserDocument } from '../../Common/Types/interfaces.types.js'
import { ForbiddenException, NotFoundException } from '../../Common/Utils/Errors/exceptions.error.js'
import CommentRepository from '../../DB/Repositories/comment.repository.js'
import notificationService from '../Notification/notification.service.js'
import type { IPaginationDto } from '../Post/post.dto.js'
import postService from '../Post/post.service.js'
import type { ICommentDto, ICreateCommentDto } from './comment.dto.js'

class CommentService {
    private commentRepo = new CommentRepository()

    private findCommentOrFail = async (post: IPostDocument, commentId: string) => {
        const comment = await this.commentRepo.findDocumentById({ id: commentId })

        if (!comment || !comment.postId.equals(post._id)) {
            throw new NotFoundException('Comment not found', null, 'COMMENT_NOT_FOUND')
        }

        return comment as ICommentDocument
    }

    createComment = async (me: IUserDocument, postId: string, { content, parentId }: ICreateCommentDto) => {
        const post = await postService.findPostForViewer(me, postId)

        const parent = parentId ? await this.findCommentOrFail(post, parentId) : null

        const comment = await this.commentRepo.createDocument({
            postId: post._id,
            userId: me._id,
            parentId: parent ? parent._id : null,
            content,
        })

        await notificationService.createNotification({
            recipientId: parent ? parent.userId : post.userId,
            senderId: me._id,
            type: parent ? notificationTypeEnum.REPLY : notificationTypeEnum.COMMENT,
            targetId: comment._id,
            postId: post._id,
        })

        return comment
    }

    getPostComments = async (me: IUserDocument, postId: string, { page, limit }: IPaginationDto) => {
        const post = await postService.findPostForViewer(me, postId)

        const [comments, total] = await Promise.all([
            this.commentRepo.findPostComments({ postId: post._id, page, limit }),
            this.commentRepo.countPostComments(post._id),
        ])

        return { comments, total, page, limit }
    }

    getReplies = async (me: IUserDocument, postId: string, commentId: string, { page, limit }: IPaginationDto) => {
        const post = await postService.findPostForViewer(me, postId)
        const comment = await this.findCommentOrFail(post, commentId)

        const [replies, total] = await Promise.all([
            this.commentRepo.findReplies({ parentId: comment._id, page, limit }),
            this.commentRepo.countReplies(comment._id),
        ])

        return { replies, total, page, limit }
    }

    getComment = async (me: IUserDocument, postId: string, commentId: string) => {
        const post = await postService.findPostForViewer(me, postId)

        return this.findCommentOrFail(post, commentId)
    }

    updateComment = async (me: IUserDocument, postId: string, commentId: string, { content }: ICommentDto) => {
        const post = await postService.getPostOrFail(postId)
        const comment = await this.findCommentOrFail(post, commentId)

        if (!comment.userId.equals(me._id)) {
            throw new ForbiddenException('Only the comment owner can update this comment', null, 'NOT_COMMENT_OWNER')
        }

        comment.content = content
        await comment.save()

        return comment
    }

    deleteComment = async (me: IUserDocument, postId: string, commentId: string) => {
        const post = await postService.getPostOrFail(postId)
        const comment = await this.findCommentOrFail(post, commentId)

        const isCommentOwner = comment.userId.equals(me._id)
        const isPostOwner = post.userId.equals(me._id)

        if (!isCommentOwner && !isPostOwner) {
            throw new ForbiddenException('Only the comment owner or the post owner can delete this comment', null, 'NOT_ALLOWED')
        }

        await this.commentRepo.deleteDocumentById(comment._id)
    }
}

export default new CommentService()
