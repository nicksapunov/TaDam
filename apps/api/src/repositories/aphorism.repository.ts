import { injectable } from "tsyringe";
import { Aphorism } from "../models/aphorism.model.js";
import type { IAphorismRepository, AphorismDto } from "../interfaces/IAphorismRepository.js";

@injectable()
export class AphorismRepository implements IAphorismRepository {
  async findPaginated(
    offset: number,
    limit: number
  ): Promise<{ items: AphorismDto[]; total: number }> {
    const [items, total] = await Promise.all([
      Aphorism.find()
        .sort({ createdAt: 1 })
        .skip(offset)
        .limit(limit)
        .exec(),
      Aphorism.countDocuments().exec(),
    ]);
    return {
      items: items.map((doc) => this.toDto(doc)),
      total,
    };
  }

  async findById(id: string): Promise<AphorismDto | null> {
    const doc = await Aphorism.findById(id).exec();
    if (!doc) return null;
    return this.toDto(doc);
  }

  async create(data: { text: string }): Promise<AphorismDto> {
    const doc = await Aphorism.create(data);
    return this.toDto(doc);
  }

  async update(id: string, data: { text: string }): Promise<AphorismDto | null> {
    const doc = await Aphorism.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).exec();
    if (!doc) return null;
    return this.toDto(doc);
  }

  async delete(id: string): Promise<boolean> {
    const doc = await Aphorism.findByIdAndDelete(id).exec();
    return doc !== null;
  }

  async count(): Promise<number> {
    return Aphorism.countDocuments().exec();
  }

  private toDto(doc: {
    _id: { toString(): string };
    text: string;
    createdAt: Date;
  }): AphorismDto {
    return {
      id: doc._id.toString(),
      text: doc.text,
      createdAt: doc.createdAt.toISOString(),
    };
  }
}
