import { MessageRepository } from "../../DB/Repositories/index.js"


export const sendMessage = (body)=>{
    const {content , receiverId} = body;
    return MessageRepository.createDocument({content , receiverId});
}

export const listMyMessage = (userId)=>{
    return MessageRepository.findDocuments({receiverId : userId})
}