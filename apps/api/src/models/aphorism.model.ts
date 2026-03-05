import { Schema, model, type InferSchemaType } from "mongoose";

const aphorismSchema = new Schema({
  text: {
    type: String,
    required: true,
    maxlength: 1000,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

aphorismSchema.index({ createdAt: 1 });

export type AphorismDocument = InferSchemaType<typeof aphorismSchema>;

export const Aphorism = model("Aphorism", aphorismSchema);
