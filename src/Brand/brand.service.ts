import { Injectable, BadRequestException } from '@nestjs/common';
import { UserType } from 'src/DB/Models/user.model';
import { BrandRepository } from 'src/DB/Repositories';
import { S3ClientService } from 'src/Common/Service/s3-client.service';

@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly s3ClientService: S3ClientService,
  ) {}

  async addBrand(body, user: Partial<UserType>, file: Express.Multer.File) {
    const { name } = body;
    const { _id } = user;
    const isNameExist = await this.brandRepository.findOneDocument({
      name: name.toLowerCase(),
    });
    if (isNameExist) {
      throw new BadRequestException('Brand already exists');
    }

    let logoKey, logoUrl;
    if (file) {
      const { key, url } = await this.s3ClientService.uploadFileOnS3(
        file,
        `${_id as unknown as string}/brands`,
      );
      logoKey = key;
      logoUrl = url;
    }
    const brand = await this.brandRepository.createDocument({
      name: name.toLowerCase(),
      createdBy: _id,
      logo: logoKey,
    });
    return { brand, logoKey, logoUrl };
  }
}
