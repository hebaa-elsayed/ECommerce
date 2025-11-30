import { Injectable, BadRequestException } from '@nestjs/common';
import { UserType } from 'src/DB/Models/user.model';
import { CategoryRepository, ProductRepository } from 'src/DB/Repositories';
import { S3ClientService } from 'src/Common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class ProductService {
  // private redis = new Redis('redis://localhost:6379');
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly productRepository: ProductRepository,
    private readonly s3ClientService: S3ClientService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}
  async create(body, user: Partial<UserType>, files: Express.Multer.File[]) {
    const { categoryId, brandId, ...rest } = body;

    const categoryData = await this.categoryRepository.findOneDocument(
      {
        _id: categoryId,
      },
      {},
      { populate: { path: 'brands', select: 'name slug' } },
    );

    if (!categoryData) {
      throw new BadRequestException('Category not found');
    }

    const brandData = categoryData?.brands.find(
      ({ _id }) => _id.toString() === brandId,
    );

    if (!brandData) {
      throw new BadRequestException('Brand not found');
    }

    let images: string[] = [];
    let imagesWithUrlIs: [url: string, key: string][] = [];
    if (files?.length) {
      const result = await this.s3ClientService.uploadFilesOnS3(
        files,
        `${user._id as unknown as string}/Products`,
      );

      images = result.map(({ key }) => key);
      imagesWithUrlIs = result.map(({ url, key }) => [url, key]);
    }

    const product = await this.productRepository.createDocument({
      ...rest,
      category: categoryId,
      brand: brandId,
      createdBy: user._id,
      images,
    });

    const returnObject: { product: any; images?: any[] } = { product };
    if (imagesWithUrlIs.length) returnObject.images = imagesWithUrlIs;
    return returnObject;
  }

  async listAllProducts(query) {
    await this.cacheManager.clear();
    const products = await this.cacheManager.get('products');
    if (!products) {
      const dbProducts = await this.productRepository.findDocuments({});
      await this.cacheManager.set('products', dbProducts);
      return dbProducts;
    }
    return products;
  }
}
