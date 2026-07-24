import express from 'express';
import { getThumbnailbyId,  getUsersThumbnails } from '../controllers/UserController.js';
import protect from '../middlewares/auth.js';

const UserRouter = express.Router();

UserRouter.get('/thumbnails', getUsersThumbnails);
UserRouter.get('/thumbnails/:id', getThumbnailbyId);

export default UserRouter;
