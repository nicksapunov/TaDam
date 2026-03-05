import { Router } from "express";
import { container } from "../container.js";
import { AphorismController } from "../controllers/aphorism.controller.js";

export function createAphorismRouter(): Router {
  const router = Router();
  const controller = container.resolve(AphorismController);

  router.get("/", controller.getList);
  router.get("/:id", controller.getById);
  router.post("/", controller.create);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}
