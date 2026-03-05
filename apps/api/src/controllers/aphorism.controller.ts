import { injectable, inject } from "tsyringe";
import type { Request, Response } from "express";
import { APHORISM_SERVICE_TOKEN } from "../tokens.js";
import { AphorismService } from "../services/aphorism.service.js";

@injectable()
export class AphorismController {
  constructor(
    @inject(APHORISM_SERVICE_TOKEN) private service: AphorismService
  ) {}

  getList = async (req: Request, res: Response): Promise<void> => {
    const offset = Math.max(0, parseInt(req.query.offset as string) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const result = await this.service.getPaginated(offset, limit);
    res.json(result);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const aphorism = await this.service.getById(req.params.id as string);
    if (!aphorism) {
      res.status(404).json({ error: "Aphorism not found" });
      return;
    }
    res.json(aphorism);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { text } = req.body;
    const aphorism = await this.service.create(text ?? "");
    res.status(201).json(aphorism);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { text } = req.body;
    const aphorism = await this.service.update(req.params.id as string, text ?? "");
    if (!aphorism) {
      res.status(404).json({ error: "Aphorism not found" });
      return;
    }
    res.json(aphorism);
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const deleted = await this.service.delete(req.params.id as string);
    if (!deleted) {
      res.status(404).json({ error: "Aphorism not found" });
      return;
    }
    res.status(204).send();
  };
}
