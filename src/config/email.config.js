import { env } from "node:process";
import {envConfig} from "./index.js";
const emails = envConfig.emails

export const emailConfig={
    service: envConfig.emails.service,
    auth:{
        user: emails.user,
        pass: emails.pass
    }
}
