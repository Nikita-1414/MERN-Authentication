import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import { createClient } from 'redis';
import cookieParser from 'cookie-parser';
import cors from 'cors';

dotenv.config();

await connectDB();
const redisUrl = process.env.REDIS_URL;
if(!redisUrl){
    console.error("Missing REDIS_URL ");
    process.exit(1);
}

export const redisClient = createClient({
    url: redisUrl,
});

// redisClient
// .connect()
// .then(() => console.log("Connected to Redis"))
// .catch(console.error);


await redisClient.connect();
console.log("Connected to Redis");

// Import routes AFTER redisClient is initialized
import userRoutes from './routes/user.js';


const app = express();

//middleware
app.use(express.json());

app.use(cookieParser());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true, //jha jha cookie bhejni ho waha ye true karna hota hai
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

//using routes
app.use('/api/v1', userRoutes);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});