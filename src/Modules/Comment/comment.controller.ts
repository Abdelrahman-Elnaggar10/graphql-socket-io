import { Router } from 'express'
import type { Response } from 'express'
import type { IRequest } from '../../Common/Types/interfaces.types.js'
import { authentication } from '../../Middlewares/authentication.middleware.js'
import { paginationDto } from '../Post/post.dto.js'
import { commentDto, createCommentDto } from './comment.dto.js'
import commentService from './comment.service.js'

const commentController = Router({ mergeParams: true })

commentController.use(authentication)

commentController.post('/', async (req: IRequest, res: Response) => {
    const comment = await commentService.createComment(req.user!, String(req.params.postId), createCommentDto(req.body))
    res.status(201).json({ message: 'Comment created successfully', data: { comment } })
})

commentController.get('/', async (req: IRequest, res: Response) => {
    const data = await commentService.getPostComments(req.user!, String(req.params.postId), paginationDto(req.query))
    res.json({ message: 'Comments fetched successfully', data })
})

commentController.get('/:id/replies', async (req: IRequest, res: Response) => {
    const data = await commentService.getReplies(
        req.user!,
        String(req.params.postId),
        String(req.params.id),
        paginationDto(req.query)
    )
    res.json({ message: 'Replies fetched successfully', data })
})

commentController.get('/:id', async (req: IRequest, res: Response) => {
    const comment = await commentService.getComment(req.user!, String(req.params.postId), String(req.params.id))
    res.json({ message: 'Comment fetched successfully', data: { comment } })
})

commentController.patch('/:id', async (req: IRequest, res: Response) => {
    const comment = await commentService.updateComment(
        req.user!,
        String(req.params.postId),
        String(req.params.id),
        commentDto(req.body)
    )
    res.json({ message: 'Comment updated successfully', data: { comment } })
})

commentController.delete('/:id', async (req: IRequest, res: Response) => {
    await commentService.deleteComment(req.user!, String(req.params.postId), String(req.params.id))
    res.json({ message: 'Comment deleted successfully' })
})

export default commentController
