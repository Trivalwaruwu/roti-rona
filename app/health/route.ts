
import { sql } from '@/lib/db';

export async function GET() {
  try {
    await sql`SELECT 1`;

    return Response.json({
      success: true,
      database: 'connected',
      message: 'Database Neon berhasil terhubung!',
    });
  } catch {
    return Response.json(
      {
        success: false,
        database: 'disconnected',
        message: 'Database Neon tidak terhubung!',
      },
      { status: 503 }
    );
  }
}
