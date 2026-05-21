import { createClient } from "redis";
import { redisConfig } from "../../config/index.js";

export const redisClient = createClient(redisConfig)

export const redisConnection = async ()=>{
    try {
        await redisClient.connect()
        console.log('Connected to Redis successfully');
    } catch (error) {
        console.error('Error connecting to Redis:', error);
    }
}