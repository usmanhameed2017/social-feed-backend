import ApiError from"./ApiError";
import type { ObjectSchema } from "joi";

const validatePayload = <T>(schema: ObjectSchema<T>, payload: unknown): T => {
    const { error, value } = schema.validate(payload, { abortEarly: true, stripUnknown: true });
    if(error) throw new ApiError(400, error.details[0]?.message);
    return value;
};

export default validatePayload;