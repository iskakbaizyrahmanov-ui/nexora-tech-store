import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import Product3D from './components/Product3D';

import { products, colorNames } from './products';
import type { Product, ColorVariant } from './products';

const formatPrice = (value: number) => `${value.toLocaleString('ru-RU')} сом`;

function ProductArtwork({ type }: { type: Product['visual'] }) {
  return <img className="product-art" src={`${import.meta.env.BASE_URL}images/${type}.png`} alt="" />;
}

function App() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedId, setSelectedId] = useState(1);
  const selectedProduct = products.find(p => p.id === selectedId) ?? products[0];
  const cartLines = Object.entries(cart).flatMap(([key, quantity]) => {
    const [id, color] = key.split(':');
    const product = products.find(p => p.id === Number(id));
    return product && quantity > 0 ? [{key, product, color: color as ColorVariant, quantity}] : [];
  });
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartLines.reduce((sum, line) => sum + line.quantity * line.product.price, 0);
  const shipping = cartTotal >= 10000 || cartCount === 0 ? 0 : 250;
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все товары');
  const [added, setAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ColorVariant>('graphite');
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderSent, setOrderSent] = useState(false);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Все товары' || product.category === category;
    const matchesQuery = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [category, query]);

  const changeQuantity = (key: string, delta: number) => setCart(current => {
    const next = {...current};
    const quantity = (next[key] ?? 0) + delta;
    if (quantity <= 0) delete next[key]; else next[key] = quantity;
    return next;
  });
  const selectProduct = (product: Product, scroll = false) => {
    setSelectedId(product.id);
    setAdded(false);
    if (scroll) document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' });
  };
  const addToCart = () => {
    changeQuantity(`${selectedId}:${selectedColor}`, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const openCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
    setOrderSent(false);
  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrderSent(true);
    setCart({});
  };

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> Бесплатная доставка по Бишкеку при заказе от 10 000 сом <span className="announcement-link">Узнать больше ↗</span></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="NEXORA — на главную"><span className="brand-mark">N</span><span>NEXORA<span className="brand-period">.</span></span></a>
        <nav className="main-nav" aria-label="Главная навигация"><a href="#catalog">Каталог</a><a href="#product">3D-витрина</a><a href="#benefits">Преимущества</a></nav>
        <div className="header-actions"><a className="header-contact" href="#footer">Контакты</a><button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Открыть корзину"><span className="bag-icon">▱</span><span>Корзина</span><span className="cart-count">{cartCount}</span></button></div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> ТЕХНОЛОГИИ, КОТОРЫЕ ВДОХНОВЛЯЮТ</div>
            <h1>Техника.<br /><span>На новом</span><br />уровне.</h1>
            <p className="hero-description">Выбирай устройства, которые меняют привычный ритм жизни. Исследуй детали в интерактивном 3D и найди свою идеальную технику.</p>
            <div className="hero-actions"><a className="primary-button" href="#catalog">Смотреть каталог <span>↗</span></a><a className="text-button" href="#product">Открыть 3D-витрину <span>↓</span></a></div>
            <div className="hero-trust"><div className="trust-avatars"><span>N</span><span>✦</span><span>+</span></div><div><strong>2 400+</strong><small>довольных покупателей</small></div><div className="trust-divider" /><div><strong>4.9/5</strong><small>средняя оценка</small></div></div>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <div className="hero-product-glow" />
            <div className="hero-floating-card"><span className="floating-label">FEATURED DROP</span><strong>NEXORA X1</strong><span>Premium wireless audio</span></div>
            <div className="hero-product-art"><ProductArtwork type="headphones" /></div>
            <div className="hero-visual-bottom"><span>01 / 08</span><span className="visual-progress"><i /></span><span>NEW COLLECTION</span></div>
            <div className="hero-side-note">DESIGNED FOR YOUR EVERYDAY</div>
          </div>
        </section>

        <section className="ticker" aria-label="Преимущества магазина"><div className="ticker-track"><span>CURATED TECHNOLOGY</span><b>✳</b><span>DESIGNED TO INSPIRE</span><b>✳</b><span>SMARTER EVERYDAY</span><b>✳</b><span>CURATED TECHNOLOGY</span><b>✳</b><span>DESIGNED TO INSPIRE</span><b>✳</b><span>SMARTER EVERYDAY</span></div></section>

        <section className="featured-section section-wrap" id="product">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ИНТЕРАКТИВНАЯ ВИТРИНА</div><h2>Рассмотри <span>каждую деталь.</span></h2></div><p>Поверни товар, приблизь и изучи его со всех сторон — прямо на странице.</p></div>
          <div className="product-selector" aria-label="Выбрать товар для 3D-просмотра">
            {products.map(p => <button key={p.id} type="button" aria-pressed={selectedId === p.id} className={selectedId === p.id ? 'selector-chip selected' : 'selector-chip'} onClick={() => selectProduct(p)}>{p.name}</button>)}
          </div>
          <div className="featured-grid">
            <div className="featured-info">
              <div className="product-kicker"><span className="status-dot" /> В НАЛИЧИИ <span className="product-code">MODEL / NX-{String(selectedId).padStart(3, '0')}</span></div>
              <div className="featured-title-row"><h3>NEXORA <span>{selectedProduct.name.replace('NEXORA ', '')}</span></h3><span className="rating">3D / <small>360°</small></span></div>
              <p className="featured-description">{selectedProduct.details}</p>
              <div className="price-row"><strong>{formatPrice(selectedProduct.price)}</strong>{selectedProduct.oldPrice && <><del>{formatPrice(selectedProduct.oldPrice)}</del><span className="discount">−{Math.round((1-selectedProduct.price/selectedProduct.oldPrice)*100)}%</span></>}</div>
              <div className="spec-grid">{selectedProduct.specs.map(([value,label],index) => <div key={label}><span className="spec-icon">{['◉','〰','⌁','◌'][index]}</span><strong>{value}</strong><small>{label}</small></div>)}</div>
              <div className="color-picker"><span>ЦВЕТ: {selectedColor === 'graphite' ? 'ГРАФИТОВЫЙ' : selectedColor === 'sand' ? 'ПЕСОЧНЫЙ' : 'МЯТНЫЙ'}</span><button type="button" className={selectedColor === 'graphite' ? 'color-dot color-black active' : 'color-dot color-black'} onClick={() => setSelectedColor('graphite')} aria-label="Графитовый" /><button type="button" className={selectedColor === 'sand' ? 'color-dot color-sand active' : 'color-dot color-sand'} onClick={() => setSelectedColor('sand')} aria-label="Песочный" /><button type="button" className={selectedColor === 'mint' ? 'color-dot color-mint active' : 'color-dot color-mint'} onClick={() => setSelectedColor('mint')} aria-label="Мятный" /></div>
              <div className="featured-actions"><button className="primary-button add-button" onClick={addToCart}>{added ? 'Добавлено ✓' : 'Добавить в корзину'} <span>↗</span></button><button className="outline-button" onClick={() => setCartOpen(true)}>Перейти в корзину</button></div>
              <div className="shipping-note"><span>✧</span> Доставка 1–2 дня · Гарантия 12 месяцев</div>
            </div>
            <Product3D key={selectedProduct.visual} model={selectedProduct.visual} productName={selectedProduct.name} colorVariant={selectedColor} />
          </div>
        </section>

        <section className="catalog-section section-wrap" id="catalog">
          <div className="section-heading catalog-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ПОДБОРКА NEXORA</div><h2>Выбери своё <span>устройство.</span></h2></div><div className="catalog-tools"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск товаров" aria-label="Поиск товаров" /></label></div></div>
          <div className="catalog-filters">{['Все товары', ...new Set(products.map(p => p.category))].map((item) => <button key={item} className={category === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="product-grid">{visibleProducts.map((product, index) => <article className="product-card" key={product.id}><div className={`product-card-visual visual-${product.visual}`}><span className="product-label">{product.label}</span><ProductArtwork type={product.visual} /><span className="product-index">{String(index + 1).padStart(2, '0')}</span></div><div className="product-card-content"><div className="product-card-meta"><span>{product.category}</span><span>↗</span></div><h3>{product.name}</h3><p>{product.description}</p><div className="product-card-bottom"><strong>{formatPrice(product.price)}</strong><button onClick={() => selectProduct(product, true)}>Смотреть 3D ↗</button></div></div></article>)}</div>
          {visibleProducts.length === 0 && <div className="empty-results">По вашему запросу ничего не найдено. Попробуйте изменить поиск.</div>}
        </section>

        <section className="benefits-section" id="benefits"><div className="section-wrap"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ПОЧЕМУ NEXORA</div><h2>Покупка без <span>сомнений.</span></h2></div><p>Мы продумываем детали, чтобы ты мог сосредоточиться на том, что действительно важно.</p></div><div className="benefit-grid"><div className="benefit-card"><span className="benefit-number">01</span><span className="benefit-icon">✧</span><h3>Проверенное качество</h3><p>Каждое устройство проходит проверку перед отправкой.</p></div><div className="benefit-card"><span className="benefit-number">02</span><span className="benefit-icon">↗</span><h3>Быстрая доставка</h3><p>Бережно доставим заказ по Бишкеку и регионам.</p></div><div className="benefit-card"><span className="benefit-number">03</span><span className="benefit-icon">◈</span><h3>Гарантия 12 месяцев</h3><p>Поддержка и гарантийное обслуживание без лишних сложностей.</p></div><div className="benefit-card"><span className="benefit-number">04</span><span className="benefit-icon">◎</span><h3>Помощь с выбором</h3><p>Подскажем характеристики и поможем подобрать устройство.</p></div></div></div></section>
      </main>

      <footer className="site-footer" id="footer"><div className="footer-main"><a className="brand" href="#top"><span className="brand-mark">N</span><span>NEXORA<span className="brand-period">.</span></span></a><p>Технологии, которые делают<br />каждый день лучше.</p><div className="footer-contact"><span>ЕСТЬ ВОПРОСЫ?</span><a href="mailto:hello@nexora.store">hello@nexora.store ↗</a></div></div><div className="footer-bottom"><span>© 2026 NEXORA TECH STORE. Учебный проект.</span><span>MADE FOR THE NEXT GENERATION <b>✳</b></span></div></footer>

      {cartOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="side-panel"><div className="panel-heading"><div><span className="eyebrow">ВАШ ВЫБОР</span><h2>Корзина <span>({cartCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Закрыть корзину">×</button></div>{cartCount > 0 ? <><div className="cart-items">{cartLines.map(({key,product,color,quantity}) => <div className="cart-line" key={key}><div className="cart-thumb"><ProductArtwork type={product.visual} /></div><div className="cart-line-info"><strong>{product.name}</strong><span>{colorNames[color]}</span><b>{formatPrice(product.price * quantity)}</b><div className="quantity-control"><button aria-label="Уменьшить количество" onClick={() => changeQuantity(key,-1)}>−</button><span>{quantity}</span><button aria-label="Увеличить количество" onClick={() => changeQuantity(key,1)}>+</button></div></div></div>)}</div><div className="cart-summary"><div><span>Товары</span><strong>{formatPrice(cartTotal)}</strong></div><div><span>Доставка</span><strong>{shipping ? formatPrice(shipping) : 'Бесплатно'}</strong></div><div className="cart-total"><span>Итого</span><strong>{formatPrice(cartTotal + shipping)}</strong></div><button className="primary-button checkout-button" onClick={openCheckout}>Оформить заказ <span>↗</span></button><button className="clear-cart" onClick={() => setCart({})}>Очистить корзину</button></div></> : <div className="empty-cart"><span>▱</span><h3>Корзина пока пуста</h3><p>Добавь понравившееся устройство — оно появится здесь.</p><button className="primary-button" onClick={() => { setCartOpen(false); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>Перейти в каталог ↗</button></div>}</aside></div>}

      {checkoutOpen && <div className="overlay modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}><div className="checkout-modal"><button className="close-button modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Закрыть">×</button>{orderSent ? <div className="order-success"><span>✓</span><h2>Заявка принята!</h2><p>Спасибо, {orderName}. Это демонстрационная форма учебного проекта — заказ не отправлялся в магазин.</p><button className="primary-button" onClick={() => setCheckoutOpen(false)}>Готово</button></div> : <><div className="eyebrow"><span className="eyebrow-line" /> ПОСЛЕДНИЙ ШАГ</div><h2>Оформление <span>заказа.</span></h2><p className="modal-description">Оставь контактные данные, чтобы увидеть демонстрацию оформления.</p><form onSubmit={submitOrder}><label>Ваше имя<input required value={orderName} onChange={(event) => setOrderName(event.target.value)} placeholder="Ваше имя" /></label><label>Номер телефона<input required value={orderPhone} onChange={(event) => setOrderPhone(event.target.value)} placeholder="+996 ___ ___ ___" /></label><div className="modal-total"><span>Итого к оплате</span><strong>{formatPrice(cartTotal + shipping)}</strong></div><button className="primary-button checkout-button" type="submit">Подтвердить заявку <span>↗</span></button></form></>}</div></div>}
    </div>
  );
}

export default App;