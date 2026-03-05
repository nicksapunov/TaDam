import "reflect-metadata";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AphorismService, ValidationError } from "../services/aphorism.service.js";
import type { IAphorismRepository, AphorismDto } from "../interfaces/IAphorismRepository.js";
import { APHORISM_REPOSITORY_TOKEN } from "../tokens.js";
import { container } from "tsyringe";

function createMockRepository(): IAphorismRepository {
  return {
    findPaginated: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  };
}

const sampleDto: AphorismDto = {
  id: "abc123",
  text: "Test aphorism",
  createdAt: "2025-01-01T00:00:00.000Z",
};

describe("AphorismService", () => {
  let service: AphorismService;
  let mockRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRepo = createMockRepository();
    container.clearInstances();
    container.register(APHORISM_REPOSITORY_TOKEN, { useValue: mockRepo });
    service = container.resolve(AphorismService);
  });

  describe("getPaginated", () => {
    it("should call repository with offset and limit", async () => {
      const result = { items: [sampleDto], total: 1 };
      (mockRepo.findPaginated as ReturnType<typeof vi.fn>).mockResolvedValue(result);

      const data = await service.getPaginated(0, 20);
      expect(data).toEqual(result);
      expect(mockRepo.findPaginated).toHaveBeenCalledWith(0, 20);
    });
  });

  describe("getById", () => {
    it("should return aphorism by id", async () => {
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(sampleDto);

      const result = await service.getById("abc123");
      expect(result).toEqual(sampleDto);
      expect(mockRepo.findById).toHaveBeenCalledWith("abc123");
    });

    it("should return null if not found", async () => {
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await service.getById("nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("create", () => {
    it("should create aphorism with valid text", async () => {
      (mockRepo.create as ReturnType<typeof vi.fn>).mockResolvedValue(sampleDto);

      const result = await service.create("Test aphorism");
      expect(result).toEqual(sampleDto);
      expect(mockRepo.create).toHaveBeenCalledWith({ text: "Test aphorism" });
    });

    it("should trim whitespace from text", async () => {
      (mockRepo.create as ReturnType<typeof vi.fn>).mockResolvedValue(sampleDto);

      await service.create("  Test aphorism  ");
      expect(mockRepo.create).toHaveBeenCalledWith({ text: "Test aphorism" });
    });

    it("should throw ValidationError for empty text", async () => {
      await expect(service.create("")).rejects.toThrow(ValidationError);
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it("should throw ValidationError for whitespace-only text", async () => {
      await expect(service.create("   ")).rejects.toThrow(ValidationError);
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it("should throw ValidationError for text > 1000 chars", async () => {
      const longText = "a".repeat(1001);
      await expect(service.create(longText)).rejects.toThrow(ValidationError);
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it("should include error details in ValidationError", async () => {
      try {
        await service.create("");
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(ValidationError);
        expect((err as ValidationError).details).toHaveProperty("text");
      }
    });
  });

  describe("update", () => {
    it("should update aphorism with valid text", async () => {
      (mockRepo.update as ReturnType<typeof vi.fn>).mockResolvedValue(sampleDto);

      const result = await service.update("abc123", "Updated text");
      expect(result).toEqual(sampleDto);
      expect(mockRepo.update).toHaveBeenCalledWith("abc123", { text: "Updated text" });
    });

    it("should throw ValidationError for empty text", async () => {
      await expect(service.update("abc123", "")).rejects.toThrow(ValidationError);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });

    it("should throw ValidationError for text > 1000 chars", async () => {
      const longText = "a".repeat(1001);
      await expect(service.update("abc123", longText)).rejects.toThrow(ValidationError);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });

    it("should return null if aphorism not found", async () => {
      (mockRepo.update as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await service.update("nonexistent", "Some text");
      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    it("should return true when deleted", async () => {
      (mockRepo.delete as ReturnType<typeof vi.fn>).mockResolvedValue(true);

      const result = await service.delete("abc123");
      expect(result).toBe(true);
      expect(mockRepo.delete).toHaveBeenCalledWith("abc123");
    });

    it("should return false when not found", async () => {
      (mockRepo.delete as ReturnType<typeof vi.fn>).mockResolvedValue(false);

      const result = await service.delete("nonexistent");
      expect(result).toBe(false);
    });
  });
});
