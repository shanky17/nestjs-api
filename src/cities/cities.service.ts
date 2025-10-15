import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditLog } from 'src/common/entities/audit-log.entity';
import { IsNull, Repository } from 'typeorm';
import { TransactionService } from '../common/transaction/transaction.service';
import { CreateCityDto } from './dto/create-city.dto';
import { UpdateCityDto } from './dto/update-city.dto';
import { City } from './entities/city.entity';

@Injectable()
export class CitiesService {
  private readonly logger: Logger = new Logger(CitiesService.name);

  constructor(
    @InjectRepository(City)
    private readonly citiesRepository: Repository<City>,
    private readonly transactionService: TransactionService,
  ) {}

  async create(createCityDto: CreateCityDto, performedBy = 'system') {
    const cityName = createCityDto.city_name.trim().toLowerCase();

    return await this.transactionService.executeInTransaction(async (qr) => {
      const existingCity = await qr.manager.findOne(City, {
        where: { city_name: cityName, city_deletedAt: IsNull() },
      });

      if (existingCity) {
        throw new ConflictException('City already exists');
      }

      const cityEntity = qr.manager.create(City, { ...createCityDto, city_name: cityName });
      const newCity = await qr.manager.save(City, cityEntity);

      const logs: AuditLog[] = [
        qr.manager.create(AuditLog, {
          action: 'CREATE',
          entity: City.name,
          entityId: newCity.city_id,
          details: { city: createCityDto },
          performedBy,
        }),
      ];

      this.logger.log(`[CityCreated]: ${newCity.city_id} - ${newCity.city_name}`);
      return { result: newCity, logs };
    });
  }

  async findAll({ skip, take }: { skip: number; take: number }) {
    return await this.citiesRepository.find({
      where: { city_deletedAt: IsNull() },
      order: { city_id: 'ASC' },
      skip,
      take,
      // withDeleted: true,
    });
  }

  async findOne(id: number) {
    const city = await this.citiesRepository.findOne({
      where: { city_id: id, city_deletedAt: IsNull() },
    });
    if (!city) {
      throw new NotFoundException('City not found');
    }

    return city;
  }

  async update(id: number, updateCityDto: UpdateCityDto, performedBy = 'system') {
    return await this.transactionService.executeInTransaction(async (qr) => {
      const city = await qr.manager.findOne(City, {
        where: { city_id: id, city_deletedAt: IsNull() },
      });
      if (!city) {
        throw new NotFoundException('City not found');
      }

      Object.assign(city, updateCityDto);
      const updatedCity = await qr.manager.save(City, city);

      const logs: AuditLog[] = [
        qr.manager.create(AuditLog, {
          action: 'UPDATE',
          entity: City.name,
          entityId: updatedCity.city_id,
          details: { city: updateCityDto },
          performedBy,
        }),
      ];

      this.logger.log(`[CityUpdated]: ${updatedCity.city_id} - ${updatedCity.city_name}`);
      return { result: updatedCity, logs };
    });
  }

  async remove(id: number, performedBy = 'system') {
    return await this.transactionService.executeInTransaction(async (qr) => {
      const city = await qr.manager.findOne(City, {
        where: { city_id: id, city_deletedAt: IsNull() },
      });
      if (!city) {
        throw new NotFoundException('City not found');
      }

      await qr.manager.softDelete(City, id);

      const logs: AuditLog[] = [
        qr.manager.create(AuditLog, {
          action: 'DELETE',
          entity: City.name,
          entityId: city.city_id,
          performedBy,
        }),
      ];

      this.logger.log(`[CityDeleted]: ${city.city_id} - ${city.city_name}`);
      return { result: {}, logs };
    });
  }
}
