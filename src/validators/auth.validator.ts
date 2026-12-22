import joi, { type ObjectSchema } from "joi";
import type { UserSignup } from "../types/users.types";

// Patterns
const fullNamePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const passowrdPattern = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&^#()[\\]{}|\\\\<>+=._-])[A-Za-z\\d@$!%*?&^#()[\\]{}|\\\\<>+=._-]+$";

// User signup validator
const userSignupValidator: ObjectSchema<UserSignup> = joi.object({
    fullName: joi.string().trim().required().min(3).max(50).pattern(fullNamePattern).label("Full name"),
    email: joi.string().trim().required().min(3).max(50).email().lowercase().label("Email"),
    age: joi.number().min(12).required().label("Age"),
    password: joi.string().min(8).max(128).pattern(new RegExp(passowrdPattern)).required().messages({
        "string.pattern.base": "Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character.",
        "string.min": "Password must be at least 8 characters long."
    }).label("Password"),
    confirmPassword: joi.string().valid(joi.ref("password")).required().label("Confirm Password")
});

// User login validator
const userLoginValidator: ObjectSchema<{ email: string; password: string; }> = joi.object({
    email: joi.string().trim().required().lowercase().max(50).label("Email"),
    password: joi.string().trim().required().max(50).label("Password")
});

// Resend OTP validator
const resendOTPValidator: ObjectSchema<{ email: string; }> = joi.object({
    email: userLoginValidator.extract("email")
});

// Verify signup OTP
const verifySignupOTPValidator: ObjectSchema<{ otp: string; nonce: string; }> = joi.object({
    otp: joi.string().trim().required().length(6).label("OTP"),
    nonce: joi.string().trim().required().length(6).label("Nonce")
});

// Forgot password validator
const forgotPasswordValidator: ObjectSchema<{ email: string; }> = joi.object({
    email: userLoginValidator.extract("email")
});

// Verify forgot password OTP
const verifyForgotPasswordOTPValidator: ObjectSchema<{ otp: string; nonce: string; }> = joi.object({
    otp: verifySignupOTPValidator.extract("otp"),
    nonce: verifySignupOTPValidator.extract("nonce")
});

// Reset password validator
const resetPasswordValidator: ObjectSchema<{ nonce: string; newPassword: string; confirmPassword: string; }> = joi.object({
    nonce: verifyForgotPasswordOTPValidator.extract("nonce"),
    newPassword: userSignupValidator.extract("password").label("New password"),
    confirmPassword: joi.string().valid(joi.ref("newPassword")).required().label("Confirm Password")
});

export { userSignupValidator, userLoginValidator, resendOTPValidator, verifySignupOTPValidator, 
forgotPasswordValidator, verifyForgotPasswordOTPValidator, resetPasswordValidator };