import axios from 'axios';

const server = "http://localhost:3000";

const getCookie = (name) =>{
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if(parts.length === 2) return parts.pop().split(';').shift();
}

const api = axios.create({
    baseURL: server,
    withCredentials: true, // Send cookies with every request
});
api.interceptors.request.use((config) => {
        if(config.method === "post" || 
           config.method === "put" ||
           config.method === "delete"){
            const csrfToken = getCookie("csrfToken");
            if(csrfToken){
                config.headers["x-csrf-token"] = csrfToken;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

let isRefreshing = false;
let isRefreshingCSRFToken = false;
let failedQueue = [];
let csrfFailedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
}
const processCSRFQueue = (error, token = null) => {
    csrfFailedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    csrfFailedQueue = [];
}

// Response interceptor to handle 403 errors and refresh token
//resposponse token se 403 error aata hai jab access token expire ho jata hai, to us case me refresh token se naya access token generate karna hota hai, aur fir se original request ko retry karna hota hai. 
// hm logout nehi honde khus isliye refresh token ka use karte hain taki user ko baar baar login na karna pade.

api.interceptors.response.use(
    (response) => response,
    async error => {
        const originalRequest = error.config;

        if (error.response?.status === 403 && !originalRequest._retry) {
            const errorCode = error.response.data?.code || "";

            if(errorCode.startsWith("CSRF_")){
                if(isRefreshingCSRFToken){
                    return new Promise(function(resolve, reject) {
                        csrfFailedQueue.push({ resolve, reject });
                    }).then(() => api(originalRequest));
                }
                originalRequest._retry = true;
                isRefreshingCSRFToken = true;

                try{
                    await api.post('/api/v1/refresh-csrf');
                    processCSRFQueue(null);
                    return api(originalRequest);
                }catch(err){
                    processCSRFQueue(err);
                    console.error("Failed to refresh csrf token:", err);
                    return Promise.reject(err);
                }finally{
                    isRefreshingCSRFToken = false;
                }
            }

            if (isRefreshing) {
                return new Promise(function(resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(() => {
                    
                    return api(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await api.post('/api/v1/refresh');
                processQueue(null);
                return api(originalRequest);
            } catch (error) {
                processQueue(error, null);
                return Promise.reject(error);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;