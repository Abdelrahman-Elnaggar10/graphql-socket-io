import { GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLNonNull, GraphQLObjectType, GraphQLString } from 'graphql'
import { commentDto, createCommentDto } from '../Modules/Comment/comment.dto.js'
import commentService from '../Modules/Comment/comment.service.js'
import notificationService from '../Modules/Notification/notification.service.js'
import { createPostDto, updatePostDto } from '../Modules/Post/post.dto.js'
import postService from '../Modules/Post/post.service.js'
import { resolver } from './graphql.helpers.js'
import { CommentType, NotificationType, PostType } from './graphql.types.js'

const requiredString = { type: new GraphQLNonNull(GraphQLString) }
const requiredId = { type: new GraphQLNonNull(GraphQLID) }

export const mutationType = new GraphQLObjectType({
    name: 'Mutation',
    fields: {
        createPost: {
            type: PostType,
            args: { content: requiredString },
            resolve: resolver((args: { content: string }, user) => postService.createPost(user, createPostDto(args))),
        },
        updatePost: {
            type: PostType,
            args: { id: requiredId, content: requiredString },
            resolve: resolver((args: { id: string; content: string }, user) =>
                postService.updatePost(user, args.id, updatePostDto({ content: args.content }))
            ),
        },
        deletePost: {
            type: GraphQLBoolean,
            args: { id: requiredId },
            resolve: resolver(async (args: { id: string }, user) => {
                await postService.deletePost(user, args.id)
                return true
            }),
        },
        createComment: {
            type: CommentType,
            args: { postId: requiredId, content: requiredString, parentId: { type: GraphQLID } },
            resolve: resolver((args: { postId: string; content: string; parentId?: string }, user) =>
                commentService.createComment(
                    user,
                    args.postId,
                    createCommentDto({ content: args.content, parentId: args.parentId })
                )
            ),
        },
        updateComment: {
            type: CommentType,
            args: { postId: requiredId, id: requiredId, content: requiredString },
            resolve: resolver((args: { postId: string; id: string; content: string }, user) =>
                commentService.updateComment(user, args.postId, args.id, commentDto({ content: args.content }))
            ),
        },
        deleteComment: {
            type: GraphQLBoolean,
            args: { postId: requiredId, id: requiredId },
            resolve: resolver(async (args: { postId: string; id: string }, user) => {
                await commentService.deleteComment(user, args.postId, args.id)
                return true
            }),
        },
        markNotificationRead: {
            type: NotificationType,
            args: { id: requiredId },
            resolve: resolver((args: { id: string }, user) => notificationService.markAsRead(user, args.id)),
        },
        markAllNotificationsRead: {
            type: GraphQLInt,
            resolve: resolver(async (_args, user) => {
                const result = await notificationService.markAllAsRead(user)
                return result.updatedCount
            }),
        },
        deleteNotification: {
            type: GraphQLBoolean,
            args: { id: requiredId },
            resolve: resolver(async (args: { id: string }, user) => {
                await notificationService.deleteNotification(user, args.id)
                return true
            }),
        },
    },
})
