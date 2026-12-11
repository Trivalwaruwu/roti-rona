
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image: string;
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Butter Croissant",
    category: "Pastry",
    price: 18000,
    stock: 15,
    description: "Croissant renyah dengan lapisan butter yang lembut.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=85",
  },
  {
    id: 2,
    name: "Classic Sourdough",
    category: "Roti",
    price: 35000,
    stock: 10,
    description: "Roti artisan dengan tekstur lembut dan kulit renyah.",
    image:
      "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=800&q=85",
  },
  {
    id: 3,
    name: "Cinnamon Roll",
    category: "Pastry",
    price: 22000,
    stock: 12,
    description: "Roti gulung kayu manis dengan glaze manis.",
    image:
      "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=800&q=85",
  },
  {
    id: 4,
    name: "Strawberry Cake",
    category: "Cake",
    price: 28000,
    stock: 8,
    description: "Cake lembut dengan krim dan strawberry segar.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=85",
  },
  {
    id: 5,
    name: "Artisan Bread",
    category: "Roti",
    price: 30000,
    stock: 9,
    description: "Roti panggang artisan untuk teman santai.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=85",
  },
  {
    id: 6,
    name: "Milk Coffee",
    category: "Minuman",
    price: 20000,
    stock: 20,
    description: "Kopi susu dengan rasa creamy dan seimbang.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=85",
  },
];

const categories = ["Semua", "Roti", "Pastry", "Cake", "Minuman"];

const defaultImages: Record<string, string> = {
  Roti: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=85",
  Pastry: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=85",
  Cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=85",
  Minuman: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=85",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function Home() {
  const [products, setProducts] = useState(initialProducts);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Gagal mengambil data produk.");
        }

        setProducts(
          result.data.map((product: Product) => ({
            ...product,
            price: Number(product.price),
          }))
        );
      } catch (error) {
        console.error("Gagal memuat produk:", error);
      }
    }

    fetchProducts();
  }, []);

  const [activeCategory, setActiveCategory] = useState("Semua");
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Roti");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "Semua" ||
        product.category === activeCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newProduct = {
      name: name.trim(),
      category,
      price: Number(price),
      stock: Number(stock),
      description: description.trim(),
      image: defaultImages[category],
    };

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProduct),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Produk gagal ditambahkan.");
      }

      setProducts((current) => [
        {
          ...result.data,
          price: Number(result.data.price),
        },
        ...current,
      ]);

      setName("");
      setCategory("Roti");
      setPrice("");
      setStock("");
      setDescription("");
      setActiveCategory("Semua");

      alert("Produk berhasil ditambahkan!");
    } catch (error) {
      console.error("Gagal menambahkan produk:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menambahkan produk."
      );
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus produk ini?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/products", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Produk gagal dihapus.");
      }

      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );

      alert("Produk berhasil dihapus!");
    } catch (error) {
      console.error("Gagal menghapus produk:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghapus produk."
      );
    }
  }

  return (
    <main>
      <div className="announcement">
        <span>✦</span> Freshly baked with love, every single day
        <span>✦</span>
      </div>

      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-symbol">R.</span>
          <span>
            ROTI RONA
            <small>ARTISAN BAKERY</small>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#menu">Our Menu</a>
          <a href="#tambah-produk">Add Product</a>
          <a href="#tentang">About</a>
        </nav>

        <a className="nav-button" href="#menu">
          Explore Menu <span>↗</span>
        </a>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            BAKED FRESH, MADE WITH LOVE
          </div>

          <h1>
            Hangatnya roti,
            <br />
            sederhananya <em>bahagia.</em>
          </h1>

          <p>
            Dari dapur kecil kami, hadir berbagai roti dan pastry
            pilihan yang dibuat dengan bahan berkualitas dan
            sepenuh hati.
          </p>

          <div className="hero-actions">
            <a className="primary-button" href="#menu">
              Explore Our Menu <span>↗</span>
            </a>
            <a className="text-button" href="#tentang">
              Our Story <span>→</span>
            </a>
          </div>

          <div className="hero-note">
            <span className="note-star">✳</span>
            <span>
              <strong>Made fresh daily</strong>
              <small>Good bread, good mood.</small>
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image" />
          <div className="image-caption">
            <span>01 / OUR SIGNATURE</span>
            <strong>Artisan & Freshly Baked</strong>
          </div>
          <div className="floating-stamp">
            <span>BAKED</span>
            <strong>with</strong>
            <span>LOVE ✳</span>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div>
          <span className="benefit-icon">✳</span>
          <span>
            <strong>Fresh Ingredients</strong>
            <small>Bahan pilihan berkualitas</small>
          </span>
        </div>
        <div>
          <span className="benefit-icon">♡</span>
          <span>
            <strong>Made With Love</strong>
            <small>Dibuat dengan sepenuh hati</small>
          </span>
        </div>
        <div>
          <span className="benefit-icon">☼</span>
          <span>
            <strong>Fresh Every Day</strong>
            <small>Selalu fresh setiap hari</small>
          </span>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              A LITTLE TASTE OF HAPPINESS
            </div>
            <h2>Our lovely <em>menu.</em></h2>
            <p>Pilihan favorit yang selalu dibuat segar untukmu.</p>
          </div>

          <div className="product-count">
            <strong>{products.length.toString().padStart(2, "0")}</strong>
            <span>PRODUCTS</span>
          </div>
        </div>

        <div className="catalog-controls">
          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                className={`category-chip ${
                  activeCategory === item ? "active" : ""
                }`}
                onClick={() => setActiveCategory(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>

          <label className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Cari produk..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div
                className="product-image"
                style={{ backgroundImage: `url("${product.image}")` }}
              >
                {index === 0 && activeCategory === "Semua" && (
                  <span className="product-badge">CUSTOMER FAVORITE</span>
                )}
                <span className="product-category">{product.category}</span>
              </div>

              <div className="product-info">
                <div className="product-title-row">
                  <h3>{product.name}</h3>
                  <span className="product-star">✳</span>
                </div>

                <p>{product.description}</p>

                <div className="product-bottom">
                  <strong>{formatPrice(product.price)}</strong>
                  <span>Stock: {product.stock}</span>
                </div>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => handleDelete(product.id)}
                  title="Hapus produk"
                >
                  <span>Hapus</span>
                  <span>×</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="empty-state">
            <span>✳</span>
            <h3>Produk belum ditemukan</h3>
            <p>Coba kata kunci atau kategori yang berbeda.</p>
          </div>
        )}
      </section>

      <section className="add-section" id="tambah-produk">
        <div className="add-intro">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            PRODUCT MANAGEMENT
          </div>
          <h2>
            Ada menu
            <br />
            baru? <em>Let&apos;s add it.</em>
          </h2>
          <p>
            Tambahkan produk baru ke katalog ROTI RONA dengan
            mengisi formulir di samping. Produk yang ditambahkan
            akan langsung tampil di daftar menu.
          </p>

          <div className="add-decoration">
            <span>✳</span>
            <span>MADE WITH CARE, SERVED WITH LOVE.</span>
          </div>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <div>
              <span>NEW COLLECTION</span>
              <h3>Tambah Produk</h3>
            </div>
            <span className="form-plus">＋</span>
          </div>

          <div className="form-group">
            <label htmlFor="product-name">Nama Produk</label>
            <input
              id="product-name"
              type="text"
              placeholder="Contoh: Chocolate Croissant"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="product-category">Kategori</label>
              <select
                id="product-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="Roti">Roti</option>
                <option value="Pastry">Pastry</option>
                <option value="Cake">Cake</option>
                <option value="Minuman">Minuman</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="product-price">Harga (Rp)</label>
              <input
                id="product-price"
                type="number"
                min="1"
                placeholder="25000"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="product-stock">Stok Produk</label>
            <input
              id="product-stock"
              type="number"
              min="0"
              placeholder="10"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="product-description">Deskripsi Produk</label>
            <textarea
              id="product-description"
              placeholder="Ceritakan sedikit tentang produk ini..."
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>

          <button className="submit-button" type="submit">
            Add New Product <span>↗</span>
          </button>
        </form>
      </section>

      <footer className="footer" id="tentang">
        <div className="footer-top">
          <a className="brand footer-brand" href="#home">
            <span className="brand-symbol">R.</span>
            <span>
              Preview Version ROTI RONA
              <small>ARTISAN BAKERY</small>
            </span>
          </a>
          <p>Good bread. Good mood. Good day.</p>
          <a href="#home" className="back-top">Back to top ↑</a>
        </div>

        <div className="footer-bottom">
          <span>© 2026 ROTI RONA. UMKM BAKERY.</span>
          <span>
            Nama Mahasiswa: <strong>Isi Nama Kamu</strong>
            {" "} | NIM: <strong>Isi NIM Kamu</strong>
          </span>
          <span>MADE WITH ♥ IN INDONESIA</span>
        </div>
      </footer>
    </main>
  );
}
