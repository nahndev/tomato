import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import type { CreateTestKitDto } from './dto/create-test-kit.dto';
import type { UpdateTestKitDto } from './dto/update-test-kit.dto';
import { TestKitsRepository } from './test-kits.repository';
import type { TestKitEntity } from './test-kits.types';

@Injectable()
export class TestKitsService {
  constructor(private readonly repository: TestKitsRepository) {}

  async list({ search, page, pageSize }: ListQueryDto): Promise<PaginatedResponse<TestKitEntity>> {
    const { items, total } = await this.repository.findMany(search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(id: string): Promise<TestKitEntity> {
    const testKit = await this.repository.findById(id);
    if (!testKit) throw new NotFoundException();
    return testKit;
  }

  async create({ name }: CreateTestKitDto): Promise<TestKitEntity> {
    const { id } = await this.repository.create(name);
    return this.get(id);
  }

  async update(id: string, { name }: UpdateTestKitDto): Promise<TestKitEntity> {
    if (!(await this.repository.update(id, { name }))) throw new NotFoundException();
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.repository.delete(id))) throw new NotFoundException();
  }
}
