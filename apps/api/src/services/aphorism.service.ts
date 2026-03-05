import { injectable, inject } from "tsyringe";
import { z } from "zod";
import { APHORISM_REPOSITORY_TOKEN } from "../tokens.js";
import type { IAphorismRepository, AphorismDto } from "../interfaces/IAphorismRepository.js";

const aphorismTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Text is required")
    .max(1000, "Text must be at most 1000 characters"),
});

export class ValidationError extends Error {
  public details: Record<string, string>;
  constructor(message: string, details: Record<string, string>) {
    super(message);
    this.name = "ValidationError";
    this.details = details;
  }
}

@injectable()
export class AphorismService {
  constructor(
    @inject(APHORISM_REPOSITORY_TOKEN) private repository: IAphorismRepository
  ) {}

  async getPaginated(offset: number, limit: number): Promise<{ items: AphorismDto[]; total: number }> {
    return this.repository.findPaginated(offset, limit);
  }

  async getById(id: string): Promise<AphorismDto | null> {
    return this.repository.findById(id);
  }

  async create(text: string): Promise<AphorismDto> {
    const validated = this.validate(text);
    return this.repository.create({ text: validated.text });
  }

  async update(id: string, text: string): Promise<AphorismDto | null> {
    const validated = this.validate(text);
    return this.repository.update(id, { text: validated.text });
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  private validate(text: string): { text: string } {
    const result = aphorismTextSchema.safeParse({ text });
    if (!result.success) {
      const details: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path.join(".");
        details[field] = issue.message;
      }
      throw new ValidationError("Validation failed", details);
    }
    return result.data;
  }
}
