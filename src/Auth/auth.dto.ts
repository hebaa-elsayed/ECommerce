import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'confirmationPasswordMatch', async: false })
class ConfirmationPasswordMatch implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    if (value !== args.object['password']) return false;
    return true;
  }
  defaultMessage(): string {
    return 'Passwords do not match';
  }
}

export class RegisterBodyDto {
  @IsString({ message: 'Name must be string' })
  @IsNotEmpty()
  name: string;
  @IsEmail()
  email: string;
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(14)
  password: string;
  @Validate(ConfirmationPasswordMatch)
  cPassword: string;
}
