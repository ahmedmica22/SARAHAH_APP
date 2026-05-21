import { ipKeyGenerator } from "express-rate-limit";
import { TooManyRequestsException } from "../Common/index.js";

export const LimiterOptions = {
  windowMs: 1 * 60 * 1000, // 15 minutes
  max: 100,
  // message:"you reached the limit of requests , please try again later" // limit each IP to 100 requests per windowMs
  handler: (req, res, next) => {
    throw new TooManyRequestsException(
      "you reached the limit of requests , please try again later",
    );
  },
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipFailedRequests: true, // to not count failed requests in the limit
  keyGenerator :(req,res) =>{

    
   return `${ipKeyGenerator(req.ip)}_${req.path}`;
  },
  requestPropertyName :'rate_Limiter_data'
};
