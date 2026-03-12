import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

// Load biến môi trường từ file .env
dotenv.config();

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  // Lifecycle Hook: Tự động chạy khi khởi động Server NestJS
  async onModuleInit() {
    try {
      await this.pool.connect();
      console.log('Đã kết nối thành công đến PostgreSQL (kanban_db)');
    } catch (error) {
      console.error('Lỗi kết nối Database:', error);
    }
  }

  // Lifecycle Hook: Tự động đóng kết nối khi tắt Server
  async onModuleDestroy() {
    await this.pool.end();
  }

  // Hàm query dùng chung cho toàn bộ dự án
  async query(text: string, params?: any[]) {
    return this.pool.query(text, params);
  }
}