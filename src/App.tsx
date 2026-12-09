import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import Product3D from './components/Product3D';

type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  oldPrice?: number;
  label: string;
  visual: 'headphones' | 'speaker' | 'watch';
};

const products: Product[] = [
  { id: 1, name: 'NEXORA X1', category: 'Аудио', description: 'Беспроводные наушники с адаптивным шумоподавлением', price: 18990, oldPrice: 21990, label: 'ХИТ ПРОДАЖ', visual: 'headphones' },
  { id: 2, name: 'NEXORA Pulse', category: 'Аудио', description: 'Портативная колонка с объёмным звучанием', price: 12990, label: 'НОВИНКА', visual: 'speaker' },
  { id: 3, name: 'NEXORA Arc', category: 'Носимые', description: 'Умные часы с ярким AMOLED-дисплеем', price: 15990, label: 'ВЫБОР РЕДАКЦИИ', visual: 'watch' },
];

const formatPrice = (value: number) => `${value.toLocaleString('ru-RU')} сом`;

function ProductArtwork({ type }: { type: Product['visual'] }) {
  if (type === 'headphones') {
    return <svg viewBox="0 0 240 180" className="product-art" aria-hidden="true"><defs><linearGradient id="hp" x1="0" x2="1"><stop stopColor="#56636a"/><stop offset=".5" stopColor="#161c20"/><stop offset="1" stopColor="#84918e"/></linearGradient></defs><path d="M56 102V83a64 64 0 0 1 128 0v19" fill="none" stroke="url(#hp)" strokeWidth="22" strokeLinecap="round"/><path d="M56 95v37M184 95v37" stroke="#8d9b9b" strokeWidth="10" strokeLinecap="round"/><rect x="33" y="91" width="48" height="72" rx="20" fill="#252e32" stroke="#94a5a1" strokeWidth="5"/><rect x="159" y="91" width="48" height="72" rx="20" fill="#252e32" stroke="#94a5a1" strokeWidth="5"/><rect x="43" y="101" width="28" height="52" rx="13" fill="#101518"/><rect x="169" y="101" width="28" height="52" rx="13" fill="#101518"/><path d="M120 33c-18 0-34 8-45 21" fill="none" stroke="#b8c8c3" strokeWidth="4" strokeLinecap="round"/></svg>;
  }
  if (type === 'speaker') {
    return <svg viewBox="0 0 240 180" className="product-art" aria-hidden="true"><defs><linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#50615e"/><stop offset="1" stopColor="#11191a"/></linearGradient></defs><rect x="74" y="18" width="92" height="145" rx="27" fill="url(#sp)" stroke="#7d9b91" strokeWidth="3"/><circle cx="120" cy="70" r="25" fill="#182123" stroke="#80938b" strokeWidth="4"/><circle cx="120" cy="70" r="11" fill="#8ab4a7"/><circle cx="120" cy="126" r="17" fill="#1a2224" stroke="#657a73" strokeWidth="4"/><path d="M104 36h32" stroke="#a6cfc2" strokeWidth="3" strokeLinecap="round"/></svg>;
  }
  return <svg viewBox="0 0 240 180" className="product-art" aria-hidden="true"><defs><linearGradient id="wa" x1="0" x2="1"><stop stopColor="#82938e"/><stop offset="1" stopColor="#202a2b"/></linearGradient></defs><path d="M92 15h56l-7 47H99zM99 119h42l7 47H92z" fill="#263133" stroke="#71837c" strokeWidth="3"/><rect x="65" y="49" width="110" height="82" rx="25" fill="url(#wa)" stroke="#9eb9ad" strokeWidth="4"/><rect x="77" y="60" width="86" height="60" rx="17" fill="#10191a"/><circle cx="120" cy="90" r="17" fill="none" stroke="#82d9c3" strokeWidth="4"/><path d="M120 77v13l9 6" fill="none" stroke="#82d9c3" strokeWidth="3" strokeLinecap="round"/></svg>;
}

function App() {
  const [cartCount, setCartCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все товары');
  const [added, setAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState<'graphite' | 'sand' | 'mint'>('graphite');
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderSent, setOrderSent] = useState(false);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Все товары' || product.category === category;
    const matchesQuery = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [category, query]);

  const addToCart = () => {
    setCartCount((count) => count + 1);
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
    setCartCount(0);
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
            <div className="hero-visual-bottom"><span>01 / 03</span><span className="visual-progress"><i /></span><span>NEW COLLECTION</span></div>
            <div className="hero-side-note">DESIGNED FOR YOUR EVERYDAY</div>
          </div>
        </section>

        <section className="ticker" aria-label="Преимущества магазина"><div className="ticker-track"><span>CURATED TECHNOLOGY</span><b>✳</b><span>DESIGNED TO INSPIRE</span><b>✳</b><span>SMARTER EVERYDAY</span><b>✳</b><span>CURATED TECHNOLOGY</span><b>✳</b><span>DESIGNED TO INSPIRE</span><b>✳</b><span>SMARTER EVERYDAY</span></div></section>

        <section className="featured-section section-wrap" id="product">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ИНТЕРАКТИВНАЯ ВИТРИНА</div><h2>Рассмотри <span>каждую деталь.</span></h2></div><p>Поверни товар, приблизь и изучи его со всех сторон — прямо на странице.</p></div>
          <div className="featured-grid">
            <div className="featured-info">
              <div className="product-kicker"><span className="status-dot" /> В НАЛИЧИИ <span className="product-code">MODEL / NX-001</span></div>
              <div className="featured-title-row"><h3>NEXORA <span>X1</span></h3><span className="rating">★★★★★ <small>4.9</small></span></div>
              <p className="featured-description">Погружение в звук без лишнего шума. NEXORA X1 объединяют точную акустику, адаптивное шумоподавление и комфорт, который ощущается с первой минуты.</p>
              <div className="price-row"><strong>{formatPrice(18990)}</strong><del>{formatPrice(21990)}</del><span className="discount">−14%</span></div>
              <div className="spec-grid"><div><span className="spec-icon">◉</span><strong>38 часов</strong><small>работы без подзарядки</small></div><div><span className="spec-icon">〰</span><strong>ANC Pro</strong><small>адаптивное шумоподавление</small></div><div><span className="spec-icon">⌁</span><strong>Bluetooth 5.3</strong><small>стабильное соединение</small></div><div><span className="spec-icon">◌</span><strong>40 мм</strong><small>динамические драйверы</small></div></div>
              <div className="color-picker"><span>ЦВЕТ: {selectedColor === 'graphite' ? 'ГРАФИТОВЫЙ' : selectedColor === 'sand' ? 'ПЕСОЧНЫЙ' : 'МЯТНЫЙ'}</span><button type="button" className={selectedColor === 'graphite' ? 'color-dot color-black active' : 'color-dot color-black'} onClick={() => setSelectedColor('graphite')} aria-label="Графитовый" /><button type="button" className={selectedColor === 'sand' ? 'color-dot color-sand active' : 'color-dot color-sand'} onClick={() => setSelectedColor('sand')} aria-label="Песочный" /><button type="button" className={selectedColor === 'mint' ? 'color-dot color-mint active' : 'color-dot color-mint'} onClick={() => setSelectedColor('mint')} aria-label="Мятный" /></div>
              <div className="featured-actions"><button className="primary-button add-button" onClick={addToCart}>{added ? 'Добавлено ✓' : 'Добавить в корзину'} <span>↗</span></button><button className="outline-button" onClick={() => setCartOpen(true)}>Перейти в корзину</button></div>
              <div className="shipping-note"><span>✧</span> Доставка 1–2 дня · Гарантия 12 месяцев</div>
            </div>
            <Product3D colorVariant={selectedColor} />
          </div>
        </section>

        <section className="catalog-section section-wrap" id="catalog">
          <div className="section-heading catalog-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ПОДБОРКА NEXORA</div><h2>Выбери своё <span>устройство.</span></h2></div><div className="catalog-tools"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск товаров" aria-label="Поиск товаров" /></label></div></div>
          <div className="catalog-filters">{['Все товары', 'Аудио', 'Носимые'].map((item) => <button key={item} className={category === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="product-grid">{visibleProducts.map((product, index) => <article className="product-card" key={product.id}><div className={`product-card-visual visual-${product.visual}`}><span className="product-label">{product.label}</span><ProductArtwork type={product.visual} /><span className="product-index">0{index + 1}</span></div><div className="product-card-content"><div className="product-card-meta"><span>{product.category}</span><span>↗</span></div><h3>{product.name}</h3><p>{product.description}</p><div className="product-card-bottom"><strong>{formatPrice(product.price)}</strong>{product.id === 1 ? <button onClick={() => document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' })}>Смотреть 3D ↗</button> : <span className="coming-soon">Скоро в продаже</span>}</div></div></article>)}</div>
          {visibleProducts.length === 0 && <div className="empty-results">По вашему запросу ничего не найдено. Попробуйте изменить поиск.</div>}
        </section>

        <section className="benefits-section" id="benefits"><div className="section-wrap"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ПОЧЕМУ NEXORA</div><h2>Покупка без <span>сомнений.</span></h2></div><p>Мы продумываем детали, чтобы ты мог сосредоточиться на том, что действительно важно.</p></div><div className="benefit-grid"><div className="benefit-card"><span className="benefit-number">01</span><span className="benefit-icon">✧</span><h3>Проверенное качество</h3><p>Каждое устройство проходит проверку перед отправкой.</p></div><div className="benefit-card"><span className="benefit-number">02</span><span className="benefit-icon">↗</span><h3>Быстрая доставка</h3><p>Бережно доставим заказ по Бишкеку и регионам.</p></div><div className="benefit-card"><span className="benefit-number">03</span><span className="benefit-icon">◈</span><h3>Гарантия 12 месяцев</h3><p>Поддержка и гарантийное обслуживание без лишних сложностей.</p></div><div className="benefit-card"><span className="benefit-number">04</span><span className="benefit-icon">◎</span><h3>Помощь с выбором</h3><p>Подскажем характеристики и поможем подобрать устройство.</p></div></div></div></section>
      </main>

      <footer className="site-footer" id="footer"><div className="footer-main"><a className="brand" href="#top"><span className="brand-mark">N</span><span>NEXORA<span className="brand-period">.</span></span></a><p>Технологии, которые делают<br />каждый день лучше.</p><div className="footer-contact"><span>ЕСТЬ ВОПРОСЫ?</span><a href="mailto:hello@nexora.store">hello@nexora.store ↗</a></div></div><div className="footer-bottom"><span>© 2026 NEXORA TECH STORE. Учебный проект.</span><span>MADE FOR THE NEXT GENERATION <b>✳</b></span></div></footer>

      {cartOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="side-panel"><div className="panel-heading"><div><span className="eyebrow">ВАШ ВЫБОР</span><h2>Корзина <span>({cartCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Закрыть корзину">×</button></div>{cartCount > 0 ? <><div className="cart-line"><div className="cart-thumb"><ProductArtwork type="headphones" /></div><div className="cart-line-info"><strong>NEXORA X1</strong><span>Беспроводные наушники · Графит</span><b>{formatPrice(18990)}</b><div className="quantity-control"><button onClick={() => setCartCount((count) => Math.max(0, count - 1))}>−</button><span>{cartCount}</span><button onClick={() => setCartCount((count) => count + 1)}>+</button></div></div></div><div className="cart-summary"><div><span>Товары</span><strong>{formatPrice(18990 * cartCount)}</strong></div><div><span>Доставка</span><strong>Бесплатно</strong></div><div className="cart-total"><span>Итого</span><strong>{formatPrice(18990 * cartCount)}</strong></div><button className="primary-button checkout-button" onClick={openCheckout}>Оформить заказ <span>↗</span></button><button className="clear-cart" onClick={() => setCartCount(0)}>Очистить корзину</button></div></> : <div className="empty-cart"><span>▱</span><h3>Корзина пока пуста</h3><p>Добавь понравившееся устройство — оно появится здесь.</p><button className="primary-button" onClick={() => { setCartOpen(false); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>Перейти в каталог ↗</button></div>}</aside></div>}

      {checkoutOpen && <div className="overlay modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}><div className="checkout-modal"><button className="close-button modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Закрыть">×</button>{orderSent ? <div className="order-success"><span>✓</span><h2>Заявка принята!</h2><p>Спасибо, {orderName}. Это демонстрационная форма учебного проекта — заказ не отправлялся в магазин.</p><button className="primary-button" onClick={() => setCheckoutOpen(false)}>Готово</button></div> : <><div className="eyebrow"><span className="eyebrow-line" /> ПОСЛЕДНИЙ ШАГ</div><h2>Оформление <span>заказа.</span></h2><p className="modal-description">Оставь контактные данные, чтобы увидеть демонстрацию оформления.</p><form onSubmit={submitOrder}><label>Ваше имя<input required value={orderName} onChange={(event) => setOrderName(event.target.value)} placeholder="Ваше имя" /></label><label>Номер телефона<input required value={orderPhone} onChange={(event) => setOrderPhone(event.target.value)} placeholder="+996 ___ ___ ___" /></label><div className="modal-total"><span>Итого к оплате</span><strong>{formatPrice(18990 * cartCount)}</strong></div><button className="primary-button checkout-button" type="submit">Подтвердить заявку <span>↗</span></button></form></>}</div></div>}
    </div>
  );
}

export default App;