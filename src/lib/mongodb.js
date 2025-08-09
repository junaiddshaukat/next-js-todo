import mongoose from "mongoose";

const MONGODB_URI =  process.env.DB_URL;

export async function connectDB() {
    return mongoose.connect(MONGODB_URI).then(()=>{
        console.log("Mongodb connected");
        
    });
}

// todo schema 
const TodoSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        done: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const Todo = mongoose.models.Todo || mongoose.model("Todo", TodoSchema);
