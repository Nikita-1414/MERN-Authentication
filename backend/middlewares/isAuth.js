import jwt from 'jsonwebtoken';
import { redisClient } from '../index.js';
import { User } from '../models/user.js';
import { isSessionActive } from '../config/generateToken.js';

export const isAuth = async (req, res, next) => {
    try {
        const token = req.cookies.accessToken;
        if (!token) {
            return res.status(403).json({ message: 'Please login to access this resource' });
        }
        const decodedData = jwt.verify(token, process.env.JWT_SECRET);
        if (!decodedData) {
            return res.status(400).json({ message: 'Invalid Token. Please login again' });
        }

        const sessionActive = await isSessionActive(
            decodedData.id, 
            decodedData.sessionId
        );

        if (!sessionActive) {
            res.clearCookie('refreshToken');
            res.clearCookie('accessToken');
            res.clearCookie('csrfToken');
            return res.status(401).json({ message: 'Session expired. You have been logged in from another device.' });
        }

        const cashUser = await redisClient.get(`user:${decodedData.id}`);

        if (cashUser) {
            req.user = JSON.parse(cashUser);
            req.sessionId = decodedData.sessionId;
            return next();
        }
        const user = await User.findById(decodedData.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        await redisClient.setEx(`user:${user._id}`, 3600, JSON.stringify(user)); //1 hour
        req.user = user;
        req.sessionId = decodedData.sessionId;
        next();

    } catch (error) {
        res.status(500).json({
            message: error.message || 'Internal Server Error',
        })

    }
}

export const authorizedAdmin = async (req, res, next) => {
    const user = req.user;
    if (user.role !== 'admin') {
        return res.status(401).json({
            message: 'You are not authorized to access this resource'
        });
    }
    next();
}
