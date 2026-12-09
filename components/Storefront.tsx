"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  Globe,
  Heart,
  MapPin,
  Menu,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  bundleProducts,
  catalog,
  categoryName,
  discountPercent,
  effectivePrice,
  formatMnt,
  ONLINE_SALE_CAT_ID,
  productUrl,
  saleProducts,
  topCategories,
  type Product,
} from "@/lib/catalog";
import { STORE, type BranchInfo } from "@/lib/store";

interface CartItem {
  product: Product;
  qty: number;
}

interface DemoReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
}

function getBranchStatus(b: BranchInfo, now: Date | null): { open: boolean; label: string } {
  if (!now) return { open: true, label: b.hours };
  const day = now.getDay();
  if (b.closedDay !== null && day === b.closedDay) {
    return { open: false, label: "Өнөөдөр амарна" };
  }
  const mins = now.getHours() * 60 + now.getMinutes();
  const openMins = b.openHour * 60 + b.openMin;
  const closeMins = b.closeHour * 60 + b.closeMin;
  if (mins >= openMins && mins < closeMins) {
    return { open: true, label: "Одоо нээлттэй" };
  }
  return { open: false, label: "Хаалттай" };
}

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [nowDate, setNowDate] = useState<Date | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedCat, setSelectedCat] = useState<number | "all" | "wishlist">("all");
  const [onlySale, setOnlySale] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "sale" | "price-asc" | "price-desc">("sale");
  const [visibleCount, setVisibleCount] = useState(24);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [demoReceipt, setDemoReceipt] = useState<DemoReceipt | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QPay (Демо загвар)");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setNowDate(new Date());
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "day" || attr === "night") setTheme(attr);
      try {
        const rawCart = localStorage.getItem("beautyme-cart");
        if (rawCart) {
          const parsed = JSON.parse(rawCart) as { id: number; qty: number }[];
          const restored = parsed
            .map((item) => {
              const product = catalog.products.find((p) => p.id === item.id);
              return product ? { product, qty: Math.max(1, item.qty) } : null;
            })
            .filter((x): x is CartItem => Boolean(x));
          setCart(restored);
        }
        const rawWish = localStorage.getItem("beautyme-wish");
        if (rawWish) {
          const parsedW = JSON.parse(rawWish) as number[];
          if (Array.isArray(parsedW)) setWishlist(parsedW);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "beautyme-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("beautyme-wish", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("beautyme-theme", next);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2300);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      showToast(exists ? "Хадгалснаас хаслаа" : `«${product.name}» хадгаллаа`);
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`«${product.name}» сагсанд нэмэгдлээ`);
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setActiveImgIdx(0);
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 7 });
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = catalog.products.filter((p) => {
      if (selectedCat === "wishlist") {
        if (!wishlist.includes(p.id)) return false;
      } else if (typeof selectedCat === "number" && !p.categories.includes(selectedCat)) {
        return false;
      }
      if (onlySale && !p.sale) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === "sale") {
      return [...list].sort((a, b) => (discountPercent(b) ?? 0) - (discountPercent(a) ?? 0));
    }
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    return list;
  }, [selectedCat, onlySale, search, sortBy, wishlist]);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + effectivePrice(i.product) * i.qty, 0);
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= STORE.freeDeliveryThreshold ? 0 : STORE.deliveryFee;
  const grandTotal = subtotal + deliveryFee;
  const missingForFree = Math.max(0, STORE.freeDeliveryThreshold - subtotal);
  const freeProgress = Math.min(100, Math.round((subtotal / STORE.freeDeliveryThreshold) * 100));

  const submitDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      showToast("Нэр, утас, хаягаа бөглөнө үү");
      return;
    }
    const orderNum = `BM-DEMO-${1000 + ((grandTotal + totalItems * 41) % 8999)}`;
    setDemoReceipt({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      address: customerAddress.trim(),
      paymentMethod,
      subtotal,
      deliveryFee,
      total: grandTotal,
      createdAt: new Date().toLocaleString("mn-MN"),
    });
    setCart([]);
    setCheckoutOpen(false);
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Holiday Promotion Ribbon */}
      <div
        style={{
          background: "linear-gradient(90deg, #3c102b, #8a1d56, #3c102b)",
          color: "#ffe8f3",
          fontSize: "0.75rem",
          textAlign: "center",
          padding: "0.48rem 1rem",
          fontWeight: 600,
          letterSpacing: "0.05em",
        }}
      >
        ✦ БАЯРЫН ОНЦГОЙ ХЯМДРАЛ -70% ХҮРТЭЛ · {saleProducts.length} ХЯМДРАЛТАЙ БАРАА · 130,000 ₮+ ХҮРГЭЛТ ҮНЭГҮЙ ✦
      </div>

      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: "var(--glass)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0.75rem 1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Цэс нээх"
              className="mobile-only btn-outline"
              style={{ width: 36, height: 36, borderRadius: "10px", alignItems: "center", justifyContent: "center" }}
            >
              <Menu size={18} />
            </button>
            <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <img
                src={STORE.logo}
                alt={STORE.name}
                width={42}
                height={42}
                style={{
                  borderRadius: "12px",
                  objectFit: "cover",
                  border: "1px solid var(--border-strong)",
                }}
              />
              <div>
                <div className="font-editorial" style={{ fontSize: "1.45rem", fontWeight: 600, lineHeight: 1 }}>
                  Beautyme
                </div>
                <div style={{ fontSize: "0.66rem", color: "var(--ink-muted)", letterSpacing: "0.08em" }}>
                  SINCE 2017 · ULAANBAATAR
                </div>
              </div>
            </a>
          </div>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#holiday-deals">Баярын хямдрал ({saleProducts.length})</a>
            <a href="#bundles">Бэлгийн багц</a>
            <a href="#catalog">Каталог</a>
            <a href="#branches">5 Салбар &amp; Цагийн хуваарь</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => {
                setSelectedCat("wishlist");
                setOnlySale(false);
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Хадгалсан бүтээгдэхүүн"
              className="btn-outline"
              style={{
                padding: "0.46rem 0.65rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontSize: "0.8rem",
              }}
            >
              <Heart size={15} fill={wishlist.length > 0 ? "var(--accent)" : "none"} color="var(--accent)" />
              {wishlist.length > 0 && <span>{wishlist.length}</span>}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              className="btn-outline"
              style={{ padding: "0.46rem 0.65rem", borderRadius: "999px", display: "inline-flex", alignItems: "center" }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-rose"
              style={{
                padding: "0.5rem 0.92rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.42rem",
                fontSize: "0.84rem",
              }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.22)",
                    padding: "0.04rem 0.42rem",
                    borderRadius: "999px",
                    fontSize: "0.75rem",
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Festive Rose-Velvet Campaign Hero */}
        <section className="beautyme-hero">
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "3rem 1.2rem 3.4rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2.4rem",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.36rem 0.88rem",
                  borderRadius: "999px",
                  background: "rgba(240, 184, 101, 0.18)",
                  border: "1px solid rgba(240, 184, 101, 0.48)",
                  color: "#fde0a8",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  marginBottom: "1rem",
                }}
              >
                <Sparkles size={14} />
                <span>ШИНЭ ЖИЛИЙН БАЯРЫН ХЯМДРАЛ · -70% ХҮРТЭЛ</span>
              </div>

              <h1
                className="font-editorial"
                style={{
                  fontSize: "clamp(2.4rem, 5.2vw, 4.2rem)",
                  lineHeight: 1.05,
                  fontWeight: 500,
                  margin: "0 0 1.1rem",
                }}
              >
                Баярын гялбаа,{" "}
                <em style={{ color: "#ff9ed0", fontStyle: "italic" }}>гэрэлтсэн арьс</em>
              </h1>

              <p
                style={{
                  fontSize: "0.98rem",
                  lineHeight: 1.72,
                  color: "#f0d4e3",
                  maxWidth: 500,
                  margin: "0 0 1.7rem",
                }}
              >
                2017 оноос хойш чанартай арьс арчилгаа, нүүр будалтын{" "}
                <strong style={{ color: "#fff" }}>{catalog.products.length} бүтээгдэхүүнийг</strong>{" "}
                хүргэж буй BeautyMe-ийн баярын урамшуулал: <strong style={{ color: "#fde0a8" }}>{saleProducts.length} бараа -70% хүртэл хямдарлаа</strong>.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.8rem" }}>
                <a
                  href="#holiday-deals"
                  className="btn-rose"
                  style={{
                    padding: "0.88rem 1.55rem",
                    borderRadius: "999px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    fontSize: "0.92rem",
                  }}
                >
                  <Tag size={16} />
                  <span>Баярын хямдрал үзэх</span>
                  <ArrowRight size={16} />
                </a>
                <a
                  href="#branches"
                  style={{
                    padding: "0.88rem 1.45rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(255, 224, 240, 0.34)",
                    color: "#fff4fa",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}
                >
                  <Clock size={15} color="#fde0a8" />
                  <span>5 Салбар &amp; Цагийн хуваарь</span>
                </a>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "0.7rem",
                  maxWidth: 440,
                }}
              >
                {[
                  { value: "-70%", label: "Баярын хямдрал" },
                  { value: "130K+", label: "Үнэгүй хүргэлт" },
                  { value: "5", label: "УБ салбар дэлгүүр" },
                ].map((st) => (
                  <div
                    key={st.label}
                    style={{
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 160, 210, 0.25)",
                      borderRadius: "14px",
                      padding: "0.75rem 0.8rem",
                    }}
                  >
                    <div style={{ fontSize: "1.22rem", fontWeight: 700, color: "#fde0a8" }}>{st.value}</div>
                    <div style={{ fontSize: "0.74rem", color: "#f0d4e3" }}>{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official BeautyMe 3-Model Studio Campaign Photo with Restrained 3D Depth */}
            <div
              className="hero-frame-wrap"
              onMouseMove={handleHeroMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            >
              <div
                className="hero-frame"
                style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
              >
                <img
                  src={STORE.heroBanner}
                  alt="BeautyMe албан ёсны арьс арчилгааны кампанит зураг"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
                <div
                  style={{
                    background: "rgba(36, 12, 27, 0.9)",
                    padding: "0.95rem 1.15rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                  }}
                >
                  <div style={{ fontSize: "0.84rem", color: "#ffe8f3" }}>
                    <strong>Online Only Sale</strong> + Бүх салбарт баярын урамшуулал
                  </div>
                  <a href="#holiday-deals" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#fde0a8" }}>
                    Хямдрал руу орох →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Animated Promo Marquee */}
        <div
          style={{
            borderBottom: "1px solid var(--border)",
            background: "var(--surface)",
            padding: "0.8rem 0",
            overflow: "hidden",
          }}
        >
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "2.5rem",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  color: "var(--ink-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                <span>✦ БАЯРЫН ХЯМДРАЛ -70% ХҮРТЭЛ</span>
                <span>✦ 130,000 ₮-ӨӨС ДЭЭШ ХҮРГЭЛТ ҮНЭГҮЙ</span>
                <span>✦ 24–48 ЦАГИЙН ШУУРХАЙ ХҮРГЭЛТ</span>
                <span>✦ УЛААНБААТАРЫН 5 САЛБАР ДЭЛГҮҮР</span>
                <span>✦ 2017 ОНООС ХОЙШ АЛБАН ЁСНЫ ГОО САЙХНЫ ДЭЛГҮҮР</span>
              </div>
            ))}
          </div>
        </div>

        {/* Holiday & Online-Only Discounts Section */}
        <section id="holiday-deals" style={{ maxWidth: 1280, margin: "0 auto", padding: "3.2rem 1.2rem 2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <div>
              <div style={{ fontSize: "0.76rem", letterSpacing: "0.14em", color: "var(--accent)", fontWeight: 700 }}>
                БАЯРЫН БОЛОН ONLINE ONLY ХЯМДРАЛ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.55rem)", fontWeight: 500, margin: "0.25rem 0 0" }}>
                Хамгийн өндөр хямдралтай {saleProducts.length} бүтээгдэхүүн
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCat(ONLINE_SALE_CAT_ID);
                setOnlySale(false);
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-outline"
              style={{ padding: "0.55rem 1.05rem", borderRadius: "999px", fontSize: "0.84rem", fontWeight: 600 }}
            >
              Online Only Sale бүгдийг үзэх →
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "1rem",
            }}
          >
            {saleProducts.slice(0, 8).map((p) => {
              const pct = discountPercent(p);
              const wished = wishlist.includes(p.id);
              return (
                <article
                  key={p.id}
                  className="beauty-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "18px",
                    padding: "0.9rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "12px",
                      padding: "0.5rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {pct && (
                      <span
                        style={{
                          position: "absolute",
                          top: 8,
                          left: 8,
                          background: "var(--accent)",
                          color: "#fff7fb",
                          padding: "0.18rem 0.55rem",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                        }}
                      >
                        -{pct}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p);
                      }}
                      aria-label="Хадгалах"
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        width: 30,
                        height: 30,
                        borderRadius: "999px",
                        background: "var(--glass)",
                        border: "1px solid var(--border)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Heart size={14} fill={wished ? "var(--accent)" : "none"} color="var(--accent)" />
                    </button>
                    {p.images[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        loading="lazy"
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.94rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--accent)", fontSize: "1.02rem" }}>
                        {formatMnt(p.sale)}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                        {formatMnt(p.price)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-rose"
                    style={{ padding: "0.58rem", borderRadius: "10px", fontSize: "0.82rem" }}
                  >
                    Сагсанд нэмэх
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Holiday Gift Sets / Skincare Bundles */}
        {bundleProducts.length > 0 && (
          <section
            id="bundles"
            style={{
              background: "var(--bg-elevated)",
              borderTop: "1px solid var(--border)",
              borderBottom: "1px solid var(--border)",
              padding: "3rem 1.2rem",
            }}
          >
            <div style={{ maxWidth: 1280, margin: "0 auto" }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.76rem", letterSpacing: "0.14em", color: "var(--holiday-gold)", fontWeight: 700 }}>
                  <Gift size={15} />
                  <span>БАЯРЫН БЭЛГИЙН БАГЦ</span>
                </div>
                <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 500, margin: "0.25rem 0 0.35rem" }}>
                  Арьс арчилгааны бэлэн багцууд
                </h2>
                <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
                  Шинэ жил болон тэмдэглэлт өдрөөр хайртай дотны хүндээ бэлэглэх цогц арчилгаа.
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
                  gap: "1rem",
                }}
              >
                {bundleProducts.map((p) => {
                  const pct = discountPercent(p);
                  return (
                    <article
                      key={p.id}
                      className="beauty-card"
                      style={{
                        background: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: "16px",
                        padding: "0.9rem",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.65rem",
                      }}
                    >
                      <div
                        onClick={() => openModal(p)}
                        style={{
                          position: "relative",
                          aspectRatio: "4 / 3",
                          background: "var(--bg-elevated)",
                          borderRadius: "10px",
                          padding: "0.45rem",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        {pct && (
                          <span style={{ position: "absolute", top: 8, left: 8, background: "var(--accent)", color: "#fff", padding: "0.16rem 0.5rem", borderRadius: "999px", fontSize: "0.7rem", fontWeight: 700 }}>
                            -{pct}%
                          </span>
                        )}
                        {p.images[0] && (
                          <img src={p.images[0]} alt={p.name} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.93rem", cursor: "pointer" }}>
                          {p.name}
                        </h3>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                          <span style={{ fontWeight: 700, color: "var(--accent)" }}>
                            {formatMnt(effectivePrice(p))}
                          </span>
                          {p.sale && p.price && (
                            <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                              {formatMnt(p.price)}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="btn-rose"
                        style={{ padding: "0.55rem", borderRadius: "9px", fontSize: "0.82rem" }}
                      >
                        Багц сонгох
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5 Branches & Exact Opening Hours Section */}
        <section id="branches" style={{ maxWidth: 1280, margin: "0 auto", padding: "3.4rem 1.2rem 1.5rem" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.76rem", letterSpacing: "0.14em", color: "var(--accent)", fontWeight: 700 }}>
              САЛБАР ДЭЛГҮҮРҮҮД БА ЦАГИЙН ХУВААРЬ
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 500, margin: "0.25rem 0 0.35rem" }}>
              Улаанбаатарын 5 салбарт өдөр бүр хүлээж байна
            </h2>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
              Салбар бүрийн яг ажиллах цаг болон амралтын өдрийг доороос шалгаад зорьж ирээрэй.
              Онлайн захиалга <strong>130,000 ₮-өөс дээш үнэгүй хүргэлттэй</strong> ({STORE.deliveryWindow}).
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "1rem",
            }}
          >
            {STORE.branches.map((b) => {
              const status = getBranchStatus(b, nowDate);
              return (
                <div
                  key={b.id}
                  className="beauty-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "18px",
                    padding: "1.2rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.6rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--accent)" }}>
                      САЛБАР #{b.id}
                    </span>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "0.18rem 0.58rem",
                        borderRadius: "999px",
                        background: status.open ? "rgba(22, 121, 79, 0.14)" : "rgba(212, 42, 118, 0.14)",
                        color: status.open ? "var(--open-green)" : "var(--accent)",
                      }}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: "1.02rem" }}>{b.name}</div>
                  <div style={{ display: "flex", gap: "0.45rem", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                    <MapPin size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b.location}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.45rem", fontSize: "0.88rem", fontWeight: 600 }}>
                    <Clock size={16} color="var(--holiday-gold)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b.hours}</span>
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: b.closedDay !== null ? "var(--accent)" : "var(--ink-muted)",
                      fontWeight: b.closedDay !== null ? 600 : 400,
                      borderTop: "1px solid var(--border)",
                      paddingTop: "0.5rem",
                    }}
                  >
                    {b.note}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Full Interactive Catalog (418 Products) */}
        <section id="catalog" style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.2rem 4rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.2rem" }}>
            <div>
              <div style={{ fontSize: "0.76rem", letterSpacing: "0.14em", color: "var(--accent)", fontWeight: 700 }}>
                БҮРЭН КАТАЛОГ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 500, margin: "0.25rem 0 0" }}>
                Бүх бүтээгдэхүүн ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat("all");
                  setVisibleCount(24);
                }}
                className={selectedCat === "all" ? "btn-rose" : "btn-outline"}
                style={{ padding: "0.44rem 0.88rem", borderRadius: "999px", fontSize: "0.8rem" }}
              >
                Бүгд ({catalog.products.length})
              </button>
              {topCategories.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCat(c.id);
                    setVisibleCount(24);
                  }}
                  className={selectedCat === c.id ? "btn-rose" : "btn-outline"}
                  style={{ padding: "0.44rem 0.88rem", borderRadius: "999px", fontSize: "0.8rem" }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "14px",
              padding: "0.85rem",
              marginBottom: "1.4rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.7rem",
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: "1 1 240px",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.55rem 0.85rem",
              }}
            >
              <Search size={16} color="var(--ink-muted)" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(24);
                }}
                placeholder="Бүтээгдэхүүн хайх (жишээ: маск, серум, сормуус)..."
                style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "0.9rem" }}
              />
            </div>

            <select
              aria-label="Эрэмбэлэх"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "sale" | "price-asc" | "price-desc")}
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.58rem 0.85rem",
                fontSize: "0.86rem",
              }}
            >
              <option value="sale">Хямдралын хувиар</option>
              <option value="featured">Шинэ ба онцлох</option>
              <option value="price-asc">Үнэ: Бага → Их</option>
              <option value="price-desc">Үнэ: Их → Бага</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setOnlySale((v) => !v);
                setVisibleCount(24);
              }}
              className={onlySale ? "btn-rose" : "btn-outline"}
              style={{ padding: "0.58rem 0.95rem", borderRadius: "10px", fontSize: "0.84rem", fontWeight: 600 }}
            >
              Зөвхөн хямдралтай ({saleProducts.length})
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {filteredProducts.slice(0, visibleCount).map((p) => {
              const pct = discountPercent(p);
              const wished = wishlist.includes(p.id);
              return (
                <article
                  key={p.id}
                  className="beauty-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "16px",
                    padding: "0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "10px",
                      padding: "0.45rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {pct && (
                      <span style={{ position: "absolute", top: 8, left: 8, background: "var(--accent)", color: "#fff", padding: "0.16rem 0.5rem", borderRadius: "999px", fontSize: "0.7rem", fontWeight: 700 }}>
                        -{pct}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p);
                      }}
                      aria-label="Хадгалах"
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        width: 28,
                        height: 28,
                        borderRadius: "999px",
                        background: "var(--glass)",
                        border: "1px solid var(--border)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Heart size={13} fill={wished ? "var(--accent)" : "none"} color="var(--accent)" />
                    </button>
                    {p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    ) : (
                      <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>Зураггүй</span>
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.92rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--accent)" }}>
                        {formatMnt(effectivePrice(p))}
                      </span>
                      {p.sale && p.price && (
                        <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                          {formatMnt(p.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="btn-rose"
                      style={{ flex: 1, padding: "0.52rem", borderRadius: "9px", fontSize: "0.8rem" }}
                    >
                      Сагсанд
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(p)}
                      className="btn-outline"
                      style={{ padding: "0.52rem 0.7rem", borderRadius: "9px", fontSize: "0.8rem" }}
                    >
                      Үзэх
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filteredProducts.length && (
            <div style={{ textAlign: "center", marginTop: "1.8rem" }}>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="btn-outline"
                style={{ padding: "0.78rem 1.8rem", borderRadius: "999px", fontWeight: 600 }}
              >
                Цааш үзэх ({filteredProducts.length - visibleCount} үлдсэн)
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          background: "#240c1b",
          color: "#fff2f8",
          borderTop: "1px solid rgba(255, 130, 190, 0.24)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "2.5rem 1.2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1.4rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            <img src={STORE.logo} alt={STORE.name} width={48} height={48} style={{ borderRadius: "12px", objectFit: "cover" }} />
            <div>
              <div className="font-editorial" style={{ fontSize: "1.35rem" }}>Beautyme · Since 2017</div>
              <div style={{ fontSize: "0.84rem", color: "#e6c3d6", marginTop: 4 }}>
                Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
              </div>
              <div style={{ fontSize: "0.74rem", color: "#c29bb1", marginTop: 4 }}>
                Хүргэлт 8,000 ₮ · 130,000 ₮-өөс дээш үнэгүй ({STORE.deliveryWindow})
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <a href={STORE.facebookUrl} target="_blank" rel="noreferrer" style={{ padding: "0.52rem 0.95rem", borderRadius: "999px", border: "1px solid rgba(255,224,240,0.28)", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}>
              <Globe size={15} />
              <span>Facebook</span>
            </a>
            <a href={STORE.instagramUrl} target="_blank" rel="noreferrer" style={{ padding: "0.52rem 0.95rem", borderRadius: "999px", border: "1px solid rgba(255,224,240,0.28)", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}>
              <Globe size={15} />
              <span>Instagram</span>
            </a>
            <a href={STORE.phoneHref} className="btn-rose" style={{ padding: "0.52rem 1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}>
              <Phone size={15} />
              <span>{STORE.phone}</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setMobileMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(21, 10, 18, 0.72)", backdropFilter: "blur(5px)", display: "flex" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "min(300px, 82vw)", height: "100%", background: "#240c1b", color: "#fff2f8", padding: "1.4rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="font-editorial" style={{ fontSize: "1.4rem" }}>Beautyme</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Хаах" style={{ background: "transparent", border: "none", color: "#fff2f8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>
            {[
              { href: "#holiday-deals", label: "Баярын хямдрал (-70%)" },
              { href: "#bundles", label: "Бэлгийн багц" },
              { href: "#branches", label: "5 Салбар & Цагийн хуваарь" },
              { href: "#catalog", label: "Бүрэн каталог (418)" },
            ].map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} style={{ padding: "0.65rem 0", borderBottom: "1px solid rgba(255,224,240,0.12)", fontSize: "0.96rem" }}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {activeProduct && (
        <div role="dialog" aria-modal="true" onClick={() => setActiveProduct(null)} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(21, 10, 18, 0.76)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 760, width: "100%", padding: "1.4rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.4rem", position: "relative", maxHeight: "90vh", overflowY: "auto" }}>
            <button type="button" onClick={() => setActiveProduct(null)} aria-label="Хаах" className="btn-outline" style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}>
              <X size={17} />
            </button>

            <div>
              <div style={{ aspectRatio: "4 / 3", background: "var(--bg-elevated)", borderRadius: "14px", padding: "0.65rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {activeProduct.images[activeImgIdx] && (
                  <img src={activeProduct.images[activeImgIdx]} alt={activeProduct.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                )}
              </div>
              {activeProduct.images.length > 1 && (
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.6rem", overflowX: "auto" }}>
                  {activeProduct.images.slice(0, 8).map((img, i) => (
                    <button key={img} type="button" onClick={() => setActiveImgIdx(i)} style={{ width: 52, height: 52, borderRadius: "8px", padding: 2, border: `2px solid ${i === activeImgIdx ? "var(--accent)" : "var(--border)"}`, cursor: "pointer", background: "var(--bg-elevated)", flexShrink: 0 }}>
                      <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--accent)", fontWeight: 700 }}>
                  {categoryName(activeProduct.categories[0]) || "BeautyMe"}
                </div>
                <h3 style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.28rem" }}>{activeProduct.name}</h3>
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem", marginBottom: "0.8rem" }}>
                  <span style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--accent)" }}>
                    {formatMnt(effectivePrice(activeProduct))}
                  </span>
                  {activeProduct.sale && activeProduct.price && (
                    <span style={{ fontSize: "0.94rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                      {formatMnt(activeProduct.price)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.6 }}>
                  {activeProduct.shortDescription || "130,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй. 24–48 цагийн дотор хүргэнэ."}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button type="button" onClick={() => { addToCart(activeProduct); setActiveProduct(null); }} className="btn-rose" style={{ padding: "0.82rem", borderRadius: "12px" }}>
                  Сагсанд нэмэх
                </button>
                <a href={productUrl(activeProduct)} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: "0.72rem", borderRadius: "12px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.85rem" }}>
                  <span>beautyme.mn дээр үзэх</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer with 130,000 ₮ Free Delivery Progress Bar */}
      {cartOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setCartOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(21, 10, 18, 0.68)", backdropFilter: "blur(5px)", display: "flex", justifyContent: "flex-end" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "min(430px, 100vw)", height: "100%", background: "var(--surface)", borderLeft: "1px solid var(--border-strong)", display: "flex", flexDirection: "column", padding: "1.2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.9rem", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>Миний сагс ({totalItems})</div>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Хаах" className="btn-outline" style={{ width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}>
                <X size={17} />
              </button>
            </div>

            {cart.length > 0 && (
              <div style={{ marginTop: "0.85rem", padding: "0.75rem", borderRadius: "12px", background: "var(--bg-elevated)", fontSize: "0.8rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: 6 }}>
                  <Truck size={15} color="var(--accent)" />
                  {missingForFree > 0 ? (
                    <span>Үнэгүй хүргэлт авахад <strong>{formatMnt(missingForFree)}</strong> дутуу байна</span>
                  ) : (
                    <span style={{ color: "var(--open-green)", fontWeight: 700 }}>Баяр хүргэе! Таны хүргэлт ҮНЭГҮЙ боллоо</span>
                  )}
                </div>
                <div style={{ height: 6, borderRadius: "999px", background: "var(--border)", overflow: "hidden" }}>
                  <div style={{ width: `${freeProgress}%`, height: "100%", background: "var(--accent)", transition: "width 0.3s ease" }} />
                </div>
              </div>
            )}

            <div style={{ flex: 1, overflowY: "auto", padding: "1rem 0", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--ink-muted)", marginTop: "3rem" }}>
                  Сагс хоосон байна.
                </div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div key={product.id} style={{ display: "flex", gap: "0.7rem", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "12px", padding: "0.7rem", alignItems: "center" }}>
                    {product.images[0] && (
                      <img src={product.images[0]} alt={product.name} style={{ width: 52, height: 52, borderRadius: "8px", objectFit: "contain" }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{product.name}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--accent)", fontWeight: 700 }}>
                        {formatMnt(effectivePrice(product))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Minus size={13} /></button>
                      <span style={{ minWidth: 18, textAlign: "center", fontWeight: 600, fontSize: "0.85rem" }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Plus size={13} /></button>
                      <button type="button" onClick={() => removeFromCart(product.id)} aria-label="Устгах" className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                  <span>Барааны дүн</span><span>{formatMnt(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                  <span>Хүргэлт</span><span>{deliveryFee === 0 ? "Үнэгүй" : formatMnt(deliveryFee)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.06rem" }}>
                  <span>Нийт дүн</span><span style={{ color: "var(--accent)" }}>{formatMnt(grandTotal)}</span>
                </div>
                <button type="button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }} className="btn-rose" style={{ padding: "0.85rem", borderRadius: "12px", marginTop: 4 }}>
                  Захиалга өгөх (Демо)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Demo Checkout Modal */}
      {checkoutOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setCheckoutOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 75, background: "rgba(21, 10, 18, 0.78)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submitDemoCheckout} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 500, width: "100%", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.85rem", maxHeight: "92vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.25rem" }}>Демо захиалга баталгаажуулах</h3>
              <button type="button" onClick={() => setCheckoutOpen(false)} className="btn-outline" style={{ width: 32, height: 32, borderRadius: "999px", display: "grid", placeItems: "center" }}><X size={16} /></button>
            </div>
            <div style={{ background: "var(--accent-soft)", border: "1px solid var(--border-strong)", borderRadius: "10px", padding: "0.65rem 0.85rem", fontSize: "0.8rem" }}>
              <strong>Демо загвар:</strong> Бодит QPay төлбөр болон И-Баримт үүсэхгүй.
            </div>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Нэр *</span>
              <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Б. Номин" style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Утас *</span>
              <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="89XX-XXXX" style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Гэрийн хаяг, орцны код *</span>
              <textarea required rows={2} value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Дүүрэг, хороо, байр, орцны код..." style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Төлбөрийн хэлбэр (Демо)</span>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }}>
                <option value="QPay (Демо загвар)">QPay (Демо загвар)</option>
                <option value="Дансаар шилжүүлэх (Демо загвар)">Дансаар шилжүүлэх (Демо загвар)</option>
              </select>
            </label>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: "1px solid var(--border)" }}>
              <span>Нийт (Демо)</span><span style={{ color: "var(--accent)" }}>{formatMnt(grandTotal)}</span>
            </div>
            <button type="submit" className="btn-rose" style={{ padding: "0.85rem", borderRadius: "12px" }}>Демо захиалга илгээх</button>
          </form>
        </div>
      )}

      {/* Simulated Receipt Modal */}
      {demoReceipt && (
        <div role="dialog" aria-modal="true" onClick={() => setDemoReceipt(null)} style={{ position: "fixed", inset: 0, zIndex: 85, background: "rgba(21, 10, 18, 0.8)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 460, width: "100%", padding: "1.6rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div style={{ textAlign: "center" }}>
              <CheckCircle2 size={42} color="var(--accent)" style={{ marginBottom: 6 }} />
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--holiday-gold)", letterSpacing: "0.08em" }}>СИМУЛЯЦИ · БОДИТ ТӨЛБӨР БИШ</div>
              <h3 style={{ margin: "0.3rem 0" }}>Демо захиалга баталгаажлаа</h3>
              <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>Дугаар: <strong>{demoReceipt.orderNumber}</strong></div>
            </div>
            <div style={{ background: "var(--bg-elevated)", borderRadius: "12px", padding: "0.9rem", fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <div><strong>Хүлээн авагч:</strong> {demoReceipt.customerName} ({demoReceipt.phone})</div>
              <div><strong>Хаяг:</strong> {demoReceipt.address}</div>
              <div><strong>Төлбөр:</strong> {demoReceipt.paymentMethod}</div>
              <div style={{ borderTop: "1px solid var(--border)", marginTop: 6, paddingTop: 6, fontWeight: 700 }}>Нийт дүн: {formatMnt(demoReceipt.total)} (Демо)</div>
            </div>
            <button type="button" onClick={() => setDemoReceipt(null)} className="btn-rose" style={{ padding: "0.8rem", borderRadius: "12px" }}>Дэлгүүр рүү буцах</button>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" style={{ position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", zIndex: 90, background: "var(--ink)", color: "var(--bg)", padding: "0.65rem 1.15rem", borderRadius: "999px", fontSize: "0.84rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
