import joi, { type ObjectSchema } from "joi";

// Add comment validator
const addCommentValidator: ObjectSchema<{ content: string; }> = joi.object({
    content: joi.string().trim().min(1).max(1000).required().label("Content")
});

export { addCommentValidator };