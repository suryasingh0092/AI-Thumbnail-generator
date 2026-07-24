import express from 'express';
import { deleteThumbnail, generateThumbnail,getThumbnailById , getUserThumbnails } from '../controllers/ThumbnailControllers.js';
import protect from '../middlewares/auth.js';


const ThumbnailRouter = express.Router();

ThumbnailRouter.post('/generate', generateThumbnail)
ThumbnailRouter.get("/",getUserThumbnails)
ThumbnailRouter.get("/.id",getThumbnailById)
ThumbnailRouter.delete('/delete/:id', deleteThumbnail)

export  default ThumbnailRouter;

