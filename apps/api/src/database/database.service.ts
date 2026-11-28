/**
 * Quản lý nhóm kết nối MySQL và giao dịch dùng chung; kiểm tra kết nối lúc API khởi động và đóng khi dừng.
 */
import {
  Injectable,
  type OnModuleInit,
  type OnModuleDestroy,
} from '@nestjs/common';
import { createPool, type Pool, type PoolConnection } from 'mysql2/promise';
import { databaseUrl } from '../production.js';

@Injectable()
// implements kiểm tra class có các hàm vòng đời đúng kiểu; Nest gọi onModuleInit/onModuleDestroy ở thời điểm tương ứng.
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  // Pool là nhóm kết nối có thể mượn/trả để dùng lại, không phải tạo kết nối mới cho từng câu truy vấn.
  private readonly pool: Pool;

  /**
   * Trả pool đã tạo để service mượn kết nối/truy vấn; không tạo pool mới mỗi lần gọi.
   */
  getPool(): Pool {
    return this.pool;
  }

  // All steps use the same connection; commit only after every step succeeds.
  /**
   * Giữ mọi bước trong callback trên cùng connection, commit khi callback hoàn tất.
   * Lỗi sẽ rollback; rollback lỗi thì hủy connection, còn bình thường finally trả connection về pool.
   */
  // <T> giữ kiểu kết quả của callback work: callback trả dữ liệu kiểu nào thì transaction trả cùng kiểu đó.
  async transaction<T>(
    work: (connection: PoolConnection) => Promise<T>,
  ): Promise<T> {
    const connection = await this.pool.getConnection();
    let released = false;
    try {
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      try {
        await connection.rollback();
      } catch {
        connection.destroy();
        released = true;
      }
      throw error;
    } finally {
      if (!released) connection.release();
    }
  }

  /**
   * Đọc DATABASE_URL để tạo pool; mỗi connection mới đặt múi giờ UTC cho truy vấn.
   * Chỉ đọc biến môi trường tại runtime; không nhúng giá trị kết nối vào source/tài liệu.
   */
  constructor() {
    const production = process.env.NODE_ENV === 'production';
    this.pool = createPool({
      uri: databaseUrl(),
      timezone: 'Z',
      charset: 'UTF8MB4_UNICODE_CI',
      connectTimeout: 5000,
      connectionLimit: production ? 4 : 10,
      queueLimit: production ? 24 : 0,
      multipleStatements: false,
    });
    this.pool.pool.on('connection', (connection) => {
      connection.query("SET time_zone = '+00:00'", (error) => {
        if (error) connection.destroy();
      });
    });
  }

  /**
   * Nest gọi lúc khởi tạo module để thử SELECT 1.
   * Đây chỉ là kiểm tra kết nối; không kiểm tra hoặc áp dụng migration/schema.
   */
  async onModuleInit(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  /**
   * Khi Nest shutdown có hook, đóng pool để giải phóng các kết nối.
   */
  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
