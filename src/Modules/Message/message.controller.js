import  { Router } from "express";
import * as messageService from "./message.service.js";
import { authenticate } from "./../../Middlewares/authentication.middleware.js";
import { responseFormatter } from "./../../Middlewares/unified-response.middleware.js";


const messageController = Router();

messageController.post('/sendmessage' , authenticate , responseFormatter(async (req,res)=>{
    const result = await messageService.sendMessage(req.body)
    return { message: "Message sent successfully", data: result, meta: { statusCode: 200 } };
}))

messageController.get('/listmymessage' , authenticate , responseFormatter(async (req,res)=>{
    const result = await messageService.listMyMessage(req.user._id)
    return { message: "Message retrieved successfully", data: result, meta: { statusCode: 200 } };
}))







export default messageController;