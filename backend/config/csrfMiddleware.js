import crypto from 'crypto';
import { redisClient } from '../index.js';

export const generateCSRFToken = async(userId, res) => {
    const csrfToken = crypto.randomBytes(32).toString('hex');

    const csrfKey = `csrfToken:${userId.toString()}`;

    await redisClient.setEx(csrfKey, 3600, csrfToken); //15 minutes

    res.cookie('csrfToken', csrfToken, {
        httpOnly: false,
        secure: true,
        sameSite: 'none',
        maxAge: 3600 * 1000, //1 hour
    });
    return csrfToken;

}

export const verifyCSRFToken = async (req, res, next) => {
    try{
        if(req.method === "GET"){
            return next();
        }
        const userId = req.user?._id;

        if(!userId){
            return res.status(401).json({message: "User not authenticated"});
        }

        const clientToken = 
        req.headers['x-csrf-token'] ||
        req.headers['x-xsrf-token'] ||
       req.headers['csrf-token'];

       if(!clientToken){
        return res.status(403).json({
            message: "CSRF token Expired. Please try again",
            code: "CSRF_TOKEN_EXPIRED",
        });
       }
       const csrfKey = `csrfToken:${userId.toString()}`;
       const storedToken = await redisClient.get(csrfKey);

       if(!storedToken){
        return res.status(403).json({
            message: "CSRF token Expired. Please try again",
            code: "CSRF_TOKEN_EXPIRED",
        });
       }

       if(storedToken !== clientToken){
        return res.status(403).json({
            message: "Invalid CSRF token. please refresh the page and try again",
            code: "CSRF_TOKEN_INVALID",
        });
       }
       next();
    }catch(error){
        console.error("Error verifying CSRF token:", error);
        return res.status(500).json({
            message: "CSRF verification failed. Please try again",
            code: "CSRF_VERIFICATION_ERROR",
        });
    }
}

export const revokeCSRFTOKEN = async (userId) => {
    const csrfKey = `csrfToken:${userId.toString()}`;
    await redisClient.del(csrfKey);
}

export const refreshCSRFToken = async (userId, res) => {
    await revokeCSRFTOKEN(userId);

    return await generateCSRFToken(userId, res);
    
}