import Joi from "joi";
import { generalValidators } from '../Common/validators/general.validators.js';

export const signupValidator = {
    body: Joi.object({
        firstName: Joi.string().min(3).max(50).required(),
        lastName: Joi.string().min(3).max(50).required(),
        email: generalValidators.email.required(),
        password: generalValidators.password.required(),
        phoneNumber: Joi.string().optional(),
        role: Joi.string().optional(),
        age: Joi.number().optional(),
    })
}

export const loginValidator = {
    body: Joi.object({
        email: generalValidators.email.required(),
        password: generalValidators.password.required(),
    })
}