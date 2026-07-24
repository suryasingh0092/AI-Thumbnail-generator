import express, { Request, Response } from 'express';
import cors from "cors";
import 'dotenv/config'
import connectDB from './configs/db.js';
import session from 'express-session'
import MongoStore from 'connect-mongo'
import AuthRouter from './routes/AuthRoutes.js';
import ThumbnailRouter from './routes/ThumbnailRoutes.js';
import UserRouter from './routes/UserRoutes.js';
// import ai from './configs/ai.js';

declare module 'express-session' {
    interface SessionData
    {
        isLoggedIn:boolean;
        userId: string
    }
}

await connectDB()               
const app = express();

// AI client placeholder. Configure your AI client (e.g., Google or OpenAI) and
// assign it to `ai`. If not configured, the /test-text route will return an error.

console.log("THIS SERVER FILE IS RUNNING");


app.use(cors({
    origin:['http://localhost:5173','http://localhost:3000','https://ai-thumbnail-generator-reactjs.vercel.app'],
    credentials:true
}))

app.set('trust proxy',1);

app.use(session({
    secret:process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized:false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // true in production
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    }, //7 days
    store: MongoStore.create({
        mongoUrl:process.env.MONGODB_URI as string,
        collectionName: 'sessions'
    })
}))
app.use(express.json())

app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});
app.use('/api/auth' ,AuthRouter )

app.use('/api/thumbnail', ThumbnailRouter)

app.use('/api/user',UserRouter);

// app.get("/test-text", async (req, res) => {
//   try {
//     const response = await ai.models.generateContent({
//   model: "gemini-2.5-flash-image-preview",
//   contents: "Generate a thumbnail of a futuristic AI robot"
// });

//     res.json({
//       success: true,
//       text: response.text,
//     });
//   } catch (error: any) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });

const port = 5000;

console.log("ABC ROUTE REGISTERED");
app.get("/abc123", (req, res) => {
  res.send("working");
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});