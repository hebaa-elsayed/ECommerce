import { Injectable } from '@nestjs/common';
import {
  FilterQuery,
  Model,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';

@Injectable()
export abstract class BaseRepository<T> {
  constructor(private readonly model: Model<T>) {}

  async createDocument(document: Partial<T>): Promise<T> {
    return this.model.create(document);
  }

  async findDocumentById(id: string): Promise<T | null> {
    return this.model.findById(id);
  }

  async findOneDocument(
    filters: FilterQuery<T>,
    project?: ProjectionType<T>,
    options?: QueryOptions<T>,
  ): Promise<T | null> {
    return this.model.findOne(filters, project, options);
  }

  async findDocuments(
    filters: FilterQuery<T>,
    project?: ProjectionType<T>,
    options?: QueryOptions<T>,
  ): Promise<T[] | null> {
    return await this.model.find(filters, project, options);
  }

  async updateDocument(
    filters: FilterQuery<T>,
    updatedObject: UpdateQuery<T>,
    options?: QueryOptions<T>,
  ) {
    return await this.model.findOneAndUpdate(filters, updatedObject, options);
  }
}
