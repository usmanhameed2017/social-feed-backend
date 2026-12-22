import { Schema, model, type AggregatePaginateModel } from "mongoose";
import type { UserInterface, UserTokenPayload } from "../types/users.types";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";
import bcrypt from "bcrypt";
import { generateAuthToken } from "../utils/authToken";

// Schema
const userSchema = new Schema<UserInterface>({
    fullName: { type: String, trim: true, required: true },
    age: { type: Number, required: true },
    email: { type: String, trim: true, required: true, lowercase: true, unique: [true, "This email has already been taken"] },
    password: { type: String, trim: true, required: true },
    status: { type: String, trim: true, enum: ["pending", "active", "suspended"], default: "pending" },
    refreshToken: { type: String, trim: true }
}, { timestamps: true });

// Add pagination plugin
userSchema.plugin(aggregatePaginate);

// Hash password
userSchema.pre("save", async function() {
    if(!this.isModified("password")) return;
    try
    {
        return this.password = await bcrypt.hash(this.password, 12);
    }
    catch(error)
    {
        throw new Error(`Failed to hash password: ${error instanceof Error ? error.message : error}`);
    }
});

// Match password
userSchema.methods.matchPassword = async function(password: string): Promise<boolean> {
    try
    {
        return await bcrypt.compare(password, this.password);
    }
    catch(error)
    {
        throw new Error(`Failed to match password: ${error instanceof Error ? error.message : error}`);
    }
};

// Generate auth tokens
userSchema.methods.generateAuthTokens = async function() {
    // Token's payload
    const payload: UserTokenPayload = {
        _id: this._id, 
        role: "user"
    };

    // Tokens
    const accessToken = generateAuthToken(payload, "user", "access");
    const refreshToken = generateAuthToken(payload, "user", "refresh");

    // Store refresh token's hash in db
    this.refreshToken = await bcrypt.hash(refreshToken, 10);
    await this.save();
    return { accessToken, refreshToken };
};

// Match refresh token
userSchema.methods.matchRefreshToken = async function(refreshToken: string): Promise<boolean> {
    try
    {
        return await bcrypt.compare(refreshToken, this.refreshToken);
    }
    catch(error)
    {
        throw new Error(`Failed to match refresh token: ${error instanceof Error ? error.message : error}`);
    }
};

// Model
const User = model<UserInterface, AggregatePaginateModel<UserInterface>>("User", userSchema);

export default User;