import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

enum roles {
  USER = 'user',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

enum gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Schema({
  timestamps: true,
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
})
export class User {
  @Prop({ trim: true, lowercase: true })
  firstName: string;

  @Prop({ trim: true, lowercase: true })
  lastName: string;

  @Prop({ unique: [true, 'Email already exists'], required: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ enum: roles, default: roles.USER })
  role: string;

  @Prop({
    min: [18, 'Age must be between 18 and 60'],
    max: [60, 'Age must be between 18 and 60'],
  })
  age: number;

  @Prop({ trim: true })
  phoneNumber: string;

  @Prop({ enum: gender, default: gender.OTHER })
  gender: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop()
  otp?: string;

  @Prop()
  otpExpiresAt?: Date;

  @Prop({ default: false })
  isConfirmed: boolean;

  @Virtual({
    get: function () {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  fullName: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

export const UserModel = MongooseModule.forFeature([
  {
    name: User.name,
    schema: UserSchema,
  },
]);

export type UserType = HydratedDocument<User>;
