import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartType } from '../Models/cart.model';
import { BaseRepository } from './base.repository';

@Injectable()
export class CartRepository extends BaseRepository<CartType> {
  constructor(@InjectModel(Cart.name) private cartModel: Model<CartType>) {
    super(cartModel);
  }
}
