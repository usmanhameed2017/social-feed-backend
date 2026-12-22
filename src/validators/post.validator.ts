import joi, { type ObjectSchema } from "joi";

// Create post validator
const createPostValidator: ObjectSchema<{ text: string; }> = joi.object({
    text: joi.string().trim().min(3).max(1000).required().label("Text")
});

export { createPostValidator };