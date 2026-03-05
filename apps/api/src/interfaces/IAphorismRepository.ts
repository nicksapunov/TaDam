export type AphorismDto = {
  id: string;
  text: string;
  createdAt: string;
};

export interface IAphorismRepository {
  findPaginated(
    offset: number,
    limit: number
  ): Promise<{ items: AphorismDto[]; total: number }>;
  findById(id: string): Promise<AphorismDto | null>;
  create(data: { text: string }): Promise<AphorismDto>;
  update(id: string, data: { text: string }): Promise<AphorismDto | null>;
  delete(id: string): Promise<boolean>;
  count(): Promise<number>;
}
