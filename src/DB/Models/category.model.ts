import { Prop, MongooseModule, Schema, SchemaFactory } from '@nestjs/mongoose';
import slugify from 'slugify';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category {
  @Prop({
    type: String,
    index: {
      name: 'idx_name_unique',
      unique: true,
    },
    required: true,
    trim: true,
  })
  name: string;

  @Prop({
    type: String,
    index: {
      name: 'idx_slug',
    },
    lowercase: true,
    trim: true,
  })
  slug: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  createdBy: Types.ObjectId;

  @Prop({ type: String })
  logo: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Brand' }] })
  brands: Types.ObjectId[];
}

const CategorySchema = SchemaFactory.createForClass(Category);

export const CategoryModel = MongooseModule.forFeatureAsync([
  {
    name: Category.name,
    useFactory: () => {
      const schema = CategorySchema;
      schema.pre('save', function () {
        this.slug = slugify(this.name, {
          replacement: '_',
          lower: true,
          trim: true,
        });
      });
      return schema;
    },
  },
]);

export type CategoryDocument = HydratedDocument<Category>;
