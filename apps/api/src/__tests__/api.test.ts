import "reflect-metadata";
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import request from "supertest";
import { container, APHORISM_REPOSITORY_TOKEN } from "../container.js";
import type {
  IAphorismRepository,
  AphorismDto,
} from "../interfaces/IAphorismRepository.js";

const mockRepo: IAphorismRepository = {
  findPaginated: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  count: vi.fn(),
};

// Register mock after container.ts (evaluated via the static import above)
// registered the real repo — tsyringe uses the last registration for a token
container.register(APHORISM_REPOSITORY_TOKEN, { useValue: mockRepo });

const sampleDto: AphorismDto = {
  id: "507f1f77bcf86cd799439011",
  text: "Knowledge is power",
  createdAt: "2025-01-01T00:00:00.000Z",
};

describe("API /api/aphorisms", () => {
  let app: any;

  beforeAll(async () => {
    const mod = await import("../app.js");
    app = mod.app;
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("GET /api/aphorisms", () => {
    it("should return empty list", async () => {
      vi.mocked(mockRepo.findPaginated).mockResolvedValue({
        items: [],
        total: 0,
      });

      const res = await request(app).get("/api/aphorisms");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ items: [], total: 0 });
    });

    it("should return list with data", async () => {
      vi.mocked(mockRepo.findPaginated).mockResolvedValue({
        items: [sampleDto],
        total: 1,
      });

      const res = await request(app).get("/api/aphorisms");
      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.total).toBe(1);
    });

    it("should respect offset and limit query params", async () => {
      vi.mocked(mockRepo.findPaginated).mockResolvedValue({
        items: [],
        total: 50,
      });

      await request(app).get("/api/aphorisms?offset=20&limit=10");
      expect(mockRepo.findPaginated).toHaveBeenCalledWith(20, 10);
    });

    it("should use default offset=0 and limit=20", async () => {
      vi.mocked(mockRepo.findPaginated).mockResolvedValue({
        items: [],
        total: 0,
      });

      await request(app).get("/api/aphorisms");
      expect(mockRepo.findPaginated).toHaveBeenCalledWith(0, 20);
    });
  });

  describe("GET /api/aphorisms/:id", () => {
    it("should return aphorism by id", async () => {
      vi.mocked(mockRepo.findById).mockResolvedValue(sampleDto);

      const res = await request(app).get(
        `/api/aphorisms/${sampleDto.id}`
      );
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(sampleDto.id);
    });

    it("should return 404 for non-existent id", async () => {
      vi.mocked(mockRepo.findById).mockResolvedValue(null);

      const res = await request(app).get(
        "/api/aphorisms/507f1f77bcf86cd799439099"
      );
      expect(res.status).toBe(404);
      expect(res.body.error).toBeDefined();
    });
  });

  describe("POST /api/aphorisms", () => {
    it("should create aphorism with valid text", async () => {
      vi.mocked(mockRepo.create).mockResolvedValue(sampleDto);

      const res = await request(app)
        .post("/api/aphorisms")
        .send({ text: "Knowledge is power" });
      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
    });

    it("should return 400 for empty text", async () => {
      const res = await request(app)
        .post("/api/aphorisms")
        .send({ text: "" });
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it("should return 400 for missing text", async () => {
      const res = await request(app).post("/api/aphorisms").send({});
      expect(res.status).toBe(400);
    });

    it("should return 400 for text > 1000 chars", async () => {
      const res = await request(app)
        .post("/api/aphorisms")
        .send({ text: "a".repeat(1001) });
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe("PATCH /api/aphorisms/:id", () => {
    it("should update aphorism with valid text", async () => {
      const updatedDto = { ...sampleDto, text: "Updated text" };
      vi.mocked(mockRepo.update).mockResolvedValue(updatedDto);

      const res = await request(app)
        .patch(`/api/aphorisms/${sampleDto.id}`)
        .send({ text: "Updated text" });
      expect(res.status).toBe(200);
      expect(res.body.text).toBe("Updated text");
    });

    it("should return 400 for empty text", async () => {
      const res = await request(app)
        .patch(`/api/aphorisms/${sampleDto.id}`)
        .send({ text: "" });
      expect(res.status).toBe(400);
    });

    it("should return 400 for text > 1000 chars", async () => {
      const res = await request(app)
        .patch(`/api/aphorisms/${sampleDto.id}`)
        .send({ text: "a".repeat(1001) });
      expect(res.status).toBe(400);
    });

    it("should return 404 for non-existent id", async () => {
      vi.mocked(mockRepo.update).mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/aphorisms/507f1f77bcf86cd799439099")
        .send({ text: "Updated text" });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/aphorisms/:id", () => {
    it("should delete existing aphorism and return 204", async () => {
      vi.mocked(mockRepo.delete).mockResolvedValue(true);

      const res = await request(app).delete(
        `/api/aphorisms/${sampleDto.id}`
      );
      expect(res.status).toBe(204);
    });

    it("should return 404 for non-existent id", async () => {
      vi.mocked(mockRepo.delete).mockResolvedValue(false);

      const res = await request(app).delete(
        "/api/aphorisms/507f1f77bcf86cd799439099"
      );
      expect(res.status).toBe(404);
    });
  });
});
