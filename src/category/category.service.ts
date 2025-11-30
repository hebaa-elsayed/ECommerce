import { BadRequestException, Injectable } from '@nestjs/common';
import { UserType } from 'src/DB/Models';
import { CategoryRepository, BrandRepository } from 'src/DB/Repositories';
import { S3ClientService } from 'src/Common';
import { Types } from 'mongoose';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly brandRepository: BrandRepository,
    private readonly s3ClientService: S3ClientService,
  ) {}
  async addCategory(
    name: string,
    brands: Types.ObjectId[],
    user: Partial<UserType>,
    file: Express.Multer.File,
  ) {
    const { _id } = user;
    const isNameExist = await this.categoryRepository.findOneDocument({
      name: name.toLowerCase(),
    });
    if (isNameExist) {
      throw new BadRequestException('Category already exists');
    }

    let logoKey, logoUrl;
    if (file) {
      const { key, url } = await this.s3ClientService.uploadFileOnS3(
        file,
        `${_id as unknown as string}/categories`,
      );
      logoKey = key;
      logoUrl = url;
    }
    if (brands?.length) {
      const isBrandExist = await this.brandRepository.findDocuments({
        _id: { $in: brands },
      });
      if (isBrandExist?.length !== brands.length) {
        throw new BadRequestException('Brands do not exist');
      }
    }
    const category = await this.categoryRepository.createDocument({
      name: name.toLowerCase(),
      createdBy: _id,
      logo: logoKey,
      brands,
    });
    return { category, logoKey, logoUrl };
  }

  async listAllCategories() {
    return this.categoryRepository.findDocuments(
      {},
      {},
      {
        populate: [
          {
            path: 'brands',
            select: 'name slug logo createdBy',
            populate: [
              {
                path: 'createdBy',
                select: 'name email',
              },
            ],
          },
        ],
      },
    );
  }
}
