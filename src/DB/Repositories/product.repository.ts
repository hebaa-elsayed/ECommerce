import { Injectable } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { ProductDocument, Product } from '../Models/product.model';
import { BaseRepository } from './base.repository';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class ProductRepository extends BaseRepository<ProductDocument> {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {
    super(productModel);
  }

  async decrementStock(cart: {
    products: { id: Types.ObjectId; quantity: number }[];
  }) {
    const bulkOps = cart.products.map(({ id, quantity }) => ({
      updateOne: {
        filter: { _id: id, stock: { $gte: quantity } },
        update: { $inc: { stock: -quantity } },
      },
    }));

    const result = await this.productModel.bulkWrite(bulkOps);

    if (result.matchedCount !== cart.products.length) {
      throw new Error(
        'One or more products are out of stock or quantity is insufficient',
      );
    }

    return result;
  }
}
