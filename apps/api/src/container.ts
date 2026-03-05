import { container } from "tsyringe";
import { AphorismRepository } from "./repositories/aphorism.repository.js";
import { AphorismService } from "./services/aphorism.service.js";
import { APHORISM_REPOSITORY_TOKEN, APHORISM_SERVICE_TOKEN } from "./tokens.js";

container.register(APHORISM_REPOSITORY_TOKEN, { useClass: AphorismRepository });
container.register(APHORISM_SERVICE_TOKEN, { useClass: AphorismService });

export { container, APHORISM_REPOSITORY_TOKEN, APHORISM_SERVICE_TOKEN };
