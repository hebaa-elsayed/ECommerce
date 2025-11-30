import { Prop, SchemaFactory, Schema, MongooseModule } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';

@Schema({ timestamps: true })
export class Brand {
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
    type: String,
  })
  logo: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  createdBy: Types.ObjectId;
}

const BrandSchema = SchemaFactory.createForClass(Brand);

export const BrandModel = MongooseModule.forFeatureAsync([
  {
    name: Brand.name,
    useFactory: () => {
      const schema = BrandSchema;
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

export type BrandDocument = HydratedDocument<Brand>;
