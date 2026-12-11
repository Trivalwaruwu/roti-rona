
import { sql } from '@/lib/db';

// GET: Mengambil semua produk
export async function GET() {
  try {
    const products = await sql`
      SELECT
        id,
        name,
        category,
        price,
        stock,
        description,
        image
      FROM products
      ORDER BY id ASC
    `;

    return Response.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Gagal mengambil produk:', error);

    return Response.json(
      {
        success: false,
        message: 'Gagal mengambil data produk.',
      },
      { status: 500 }
    );
  }
}

// POST: Menambahkan produk baru
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, category, price, stock, description, image } = body;

    const productPrice = Number(price);
    const productStock = Number(stock);

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof category !== 'string' ||
      !category.trim() ||
      !Number.isFinite(productPrice) ||
      productPrice <= 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return Response.json(
        {
          success: false,
          message: 'Data produk tidak valid.',
        },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO products (
        name,
        category,
        price,
        stock,
        description,
        image
      )
      VALUES (
        ${name.trim()},
        ${category.trim()},
        ${productPrice},
        ${productStock},
        ${description.trim()},
        ${typeof image === 'string' ? image : ''}
      )
      RETURNING
        id,
        name,
        category,
        price,
        stock,
        description,
        image
    `;

    return Response.json({
      success: true,
      message: 'Produk berhasil ditambahkan!',
      data: result[0],
    });
  } catch (error) {
    console.error('Gagal menambahkan produk:', error);

    return Response.json(
      {
        success: false,
        message: 'Gagal menambahkan produk.',
      },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus produk berdasarkan ID
export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return Response.json(
        {
          success: false,
          message: 'ID produk tidak valid.',
        },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM products
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json(
        {
          success: false,
          message: 'Produk tidak ditemukan.',
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: 'Produk berhasil dihapus!',
    });
  } catch (error) {
    console.error('Gagal menghapus produk:', error);

    return Response.json(
      {
        success: false,
        message: 'Gagal menghapus produk.',
      },
      { status: 500 }
    );
  }
}
