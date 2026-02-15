import jwt from 'jsonwebtoken';
import { redisClient } from '../index.js';
import { generateCSRFToken, revokeCSRFTOKEN } from './csrfMiddleware.js';
import crypto from 'crypto';

//generate access token and refresh token
export const generateToken = async(id, res )=>{
    const sessionId = crypto.randomBytes(16).toString('hex');

    //access token expiry hone k baad user automatically logout na ho jaye isliye refresh token ka use karte hain

    const accessToken = jwt.sign({id, sessionId}, process.env.JWT_SECRET, {
        expiresIn: '15m',
    });
    const refreshToken = jwt.sign({id, sessionId}, process.env.REFRESH_SECRET, {
        expiresIn: '7d',
    });

    const refreshTokenKey = `refreshToken:${id}`;
    const activeSessionKey = `active_session:${id}`;
    const sessionDataKey = `session:${sessionId}`;

    const existingSession = await redisClient.get(activeSessionKey);
    if(existingSession){
        await redisClient.del(`session:${existingSession}`);
        await redisClient.del(refreshToken);
    }

    const sessionData = {
        userId: id,
        sessionId,
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
    };

    
    await redisClient.setEx(refreshTokenKey, 7 * 24 * 60 * 60, refreshToken); //7 days
    await redisClient.setEx(sessionDataKey, 7 * 24 * 60 * 60, JSON.stringify(sessionData)); //7 days

    await redisClient.setEx(activeSessionKey, 7 * 24 * 60 * 60, sessionId); //7 days

    res.cookie('accessToken', accessToken, {
        httpOnly: true,  
        secure: true, 
        sameSite: 'none',  //CSRF attack se bachane ke liye
        maxAge: 15 * 60 * 1000, //15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const csrfToken =await generateCSRFToken(id, res);

    return {accessToken, refreshToken, csrfToken, sessionId};
    

}

//verify refresh token
export const verifyRefreshToken = async (refreshToken) => {
    try{
        const decode = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
        const storeToken = await redisClient.get(`refreshToken:${decode.id}`);
        
        if(storeToken !== refreshToken){
            return null;
        }

        
        const activeSessionId = await redisClient.get(`active_session:${decode.id}`);
        if(activeSessionId !== decode.sessionId){
            return null;
        }

        //Session data ko verify karna bhi zaruri hai kyunki agar session data expire ho gaya ya delete ho gaya to bhi token invalid ho
        const sessionData = await redisClient.get(`session:${decode.sessionId}`);
        if(!sessionData){
            return null;
        }

        const parsedSessionData = JSON.parse(sessionData);
        parsedSessionData.lastActivity = new Date().toISOString();

        await redisClient.setEx(`session:${decode.sessionId}`, 7 * 24 * 60 * 60, 
            JSON.stringify(parsedSessionData)); //Session data ko update karna
        return decode;
    }catch(err){
        return null;
    }
}

export const generateAccessToken = (id, sessionId, res) => {
    const accessToken = jwt.sign({id, sessionId}, process.env.JWT_SECRET, {
        expiresIn: '15m',
    });
    res.cookie('accessToken', accessToken, {
        httpOnly: true,  
        secure: true, 
        sameSite: 'none',  //CSRF attack se bachane ke liye
        maxAge: 15 * 60 * 1000, //1 minute
    });
}

export const revokeRefreshToken = async (userId) => {
    const activeSessionId = await redisClient.get(`active_session:${userId}`);
    await redisClient.del(`refreshToken:${userId}`);
    await redisClient.del(`active_session:${userId}`);

    if(activeSessionId){
        await redisClient.del(`session:${activeSessionId}`);
    }
    await revokeCSRFTOKEN(userId);
}

export const isSessionActive = async (userId, sessionId) => {
    const activeSessionId = await redisClient.get(`active_session:${userId}`);

    return activeSessionId === sessionId;
}
    