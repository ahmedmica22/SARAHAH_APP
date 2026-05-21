import { redisClient } from './../Clients/index.js';
export const set = ({key , value , options ={}})=>{
return redisClient.set(key , value , options)
}

export const get = ({key})=>{
    return redisClient.get(key)
}

export const expire = ({key , time})=>{
    return redisClient.expire(key , time)
}

export const TTL = ({key})=>{
    return redisClient.ttl(key)
}

export const del = ({key})=>{
    return redisClient.del(key)
}

export const keys =()=>{
    return redisClient.keys('*')
}
export const hset = ({key , value , options = {}}) =>{
    return redisClient.hset(key , value , options)
}

const calculateTokenTtl =(time)=>{
   const curentTime = Math.floor(Date.now() / 1000); 
   return time - curentTime
}
export const blackListToken = async ({key , exp})=>{
   
    let ttlSeconds;
    if(exp){
ttlSeconds = calculateTokenTtl(exp)
    }
    if (ttlSeconds<=0){
        console.log('this tt is already expired');
        
    }
    return set ({key , value:'true' , options:{EX:ttlSeconds}})
   
}

