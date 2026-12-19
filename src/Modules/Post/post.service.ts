import { isValidObjectId, Types } from 'mongoose'
import { privacyEnum } from '../../Common/Types/enum.js'
import type { IPostDocument, IUserDocument } from '../../Common/Types/interfaces.types.js'
import { BadRequestException, ForbiddenException, NotFoundException } from '../../Common/Utils/Errors/exceptions.error.js'
import PostRepository from '../../DB/Repositories/post.repository.js'
import UserRepository from '../../DB/Repositories/user.repository.js'
import type { IPaginationDto, IPostContentDto } from './post.dto.js'

class PostService {
    private postRepo = new PostRepository()
    private userRepo = new UserRepository()

    private assertCanViewUser = async (viewer: IUserDocument, ownerId: Types.ObjectId | string) => {
        if (String(viewer._id) === String(ownerId)) return

        const owner = await this.userRepo.findDocumentById({ id: ownerId, projection: 'privacy followers' })
        if (!owner) throw new NotFoundException('User not found', null, 'USER_NOT_FOUND')

        const isFollower = owner.followers.some((followerId) => followerId.equals(viewer._id))

        if (owner.privacy === privacyEnum.PRIVATE && !isFollower) {
            throw new ForbiddenException('This account is private, follow it to see its posts', null, 'PRIVATE_ACCOUNT')
        }
    }

    private listPosts = async (userIds: Types.ObjectId[], { page, limit }: IPaginationDto) => {
        const [posts, total] = await Promise.all([
            this.postRepo.findPostsByUsers({ userIds, page, limit }),
            this.postRepo.countPostsByUsers(userIds),
        ])

        return { posts, total, page, limit }
    }

    getPostOrFail = async (postId: string) => {
        const post = await this.postRepo.findDocumentById({ id: postId })
        if (!post) throw new NotFoundException('Post not found', null, 'POST_NOT_FOUND')
        return post as IPostDocument
    }

    findPostForViewer = async (viewer: IUserDocument, postId: string) => {
        const post = await this.getPostOrFail(postId)
        await this.assertCanViewUser(viewer, post.userId)
        return post
    }

    createPost = async (me: IUserDocument, { content }: IPostContentDto) => {
        return this.postRepo.createDocument({ userId: me._id, content })
    }

    getMyPosts = async (me: IUserDocument, pagination: IPaginationDto) => {
        return this.listPosts([me._id], pagination)
    }

    getFeed = async (me: IUserDocument, pagination: IPaginationDto) => {
        return this.listPosts([me._id, ...me.following], pagination)
    }

    getUserPosts = async (viewer: IUserDocument, userId: string, pagination: IPaginationDto) => {
        if (!isValidObjectId(userId)) throw new BadRequestException('Invalid ObjectId format', null, 'INVALID_ID')

        await this.assertCanViewUser(viewer, userId)

        return this.listPosts([new Types.ObjectId(userId)], pagination)
    }

    getPost = async (me: IUserDocument, postId: string) => {
        return this.findPostForViewer(me, postId)
    }

    updatePost = async (me: IUserDocument, postId: string, { content }: IPostContentDto) => {
        const post = await this.getPostOrFail(postId)

        if (!post.userId.equals(me._id)) {
            throw new ForbiddenException('Only the post owner can update this post', null, 'NOT_POST_OWNER')
        }

        post.content = content
        await post.save()

        return post
    }

    deletePost = async (me: IUserDocument, postId: string) => {
        const post = await this.getPostOrFail(postId)

        if (!post.userId.equals(me._id)) {
            throw new ForbiddenException('Only the post owner can delete this post', null, 'NOT_POST_OWNER')
        }

        await this.postRepo.deleteDocumentById(post._id)
    }
}

export default new PostService()
