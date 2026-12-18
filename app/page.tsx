'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import {
  ArrowDown,
  ArrowRight,
  Clock3,
  ExternalLink,
  MapPin,
  Minus,
  Navigation,
  Plus,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react'

type Category = 'Desayunos' | 'Platos Fuertes' | 'Bebidas' | 'Postres'
type OrderMode = 'Para comer aquí' | 'Para llevar' | 'Express'
type Dish = {
  id: string
  name: string
  description: string
  price: number
  category: Category
  image: string
  tag?: string
}
type Cart = Record<string, number>
type OpenStatus = { isOpen: boolean; text: string }
type DayKey = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'
type DaySchedule = { open: number; close: number; openLabel: string; closeLabel: string }

const WEEK_ORDER: DayKey[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const OPENING_HOURS: Record<DayKey, DaySchedule> = {
  Mon: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Tue: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Wed: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Thu: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Fri: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Sat: { open: 7 * 60, close: 18 * 60, openLabel: '7:00 a. m.', closeLabel: '6:00 p. m.' },
  Sun: { open: 8 * 60, close: 15 * 60, openLabel: '8:00 a. m.', closeLabel: '3:00 p. m.' },
}

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.98 9.98 0 0 0 4.94 1.3h.01c5.53 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2zm5.82 14.23c-.25.7-1.44 1.34-2 1.42-.51.08-1.16.11-1.88-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.12 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.45 1.52.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.07.13.07.73-.18 1.43z" />
    </svg>
  )
}

const dishes: Dish[] = [
  { id: 'gallo-pinto', name: 'Gallo pinto Brasa', description: 'Frijoles, arroz, huevo al gusto, plátano maduro y natilla.', price: 4200, category: 'Desayunos', image: '/brasa-cafe.png', tag: 'Favorito' },
  { id: 'tostada', name: 'Tostada de aguacate', description: 'Pan de masa madre, aguacate fresco, huevo pochado y limón.', price: 3900, category: 'Desayunos', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=720&q=85' },
  { id: 'pancakes', name: 'Pancakes de la casa', description: 'Frutos rojos, miel de tapa y mantequilla batida.', price: 3600, category: 'Desayunos', image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=720&q=85' },
  { id: 'casado', name: 'Casado de la huerta', description: 'Pollo a la parrilla, arroz, frijoles, ensalada y picadillo.', price: 5900, category: 'Platos Fuertes', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=720&q=85', tag: 'De temporada' },
  { id: 'sandwich', name: 'Sándwich Brasa', description: 'Pollo, queso tierno, tomate y pesto de culantro en focaccia.', price: 5200, category: 'Platos Fuertes', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=720&q=85' },
  { id: 'bowl', name: 'Bowl de temporada', description: 'Quinoa, vegetales rostizados, aguacate y aderezo cítrico.', price: 4900, category: 'Platos Fuertes', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=720&q=85' },
  { id: 'cafe', name: 'Café chorreado', description: 'Café de especialidad de Tarrazú, preparado al momento.', price: 1800, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=720&q=85', tag: 'Café local' },
  { id: 'coldbrew', name: 'Cold brew cítrico', description: 'Café infusionado en frío, naranja y un toque de tapa.', price: 2400, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=720&q=85' },
  { id: 'limonada', name: 'Limonada con hierbabuena', description: 'Limón mandarina, hierbabuena fresca y tapa dulce.', price: 2000, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=720&q=85' },
  { id: 'queque', name: 'Queque de banano', description: 'Horneado en casa con nueces y chocolate oscuro.', price: 2200, category: 'Postres', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=720&q=85' },
  { id: 'tres-leches', name: 'Tres leches de café', description: 'Nuestra versión cremosa con café de origen costarricense.', price: 2800, category: 'Postres', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=720&q=85', tag: 'Hecho aquí' },
]

const categories: Category[] = ['Desayunos', 'Platos Fuertes', 'Bebidas', 'Postres']
const orderModes: OrderMode[] = ['Para comer aquí', 'Para llevar', 'Express']

const reviews = [
  {
    id: 'r1',
    name: 'María José C.',
    initials: 'MJ',
    date: 'Hace 2 semanas',
    text: 'El gallo pinto Brasa y el café chorreado son otro nivel. Lugar tranquilo en Escalante para desayunar sin prisa y con atención súper cálida.',
  },
  {
    id: 'r2',
    name: 'Andrés M.',
    initials: 'AM',
    date: 'Hace 1 mes',
    text: 'Pedí el casado de la huerta y un cold brew cítrico. Todo fresco, porciones generosas y el pedido por WhatsApp estuvo listo apenas llegué.',
  },
  {
    id: 'r3',
    name: 'Sofía R.',
    initials: 'SR',
    date: 'Hace 1 mes',
    text: 'El tres leches de café y la tostada de aguacate son mis favoritos. La terraza tiene mucha luz natural y un ambiente muy acogedor.',
  },
  {
    id: 'r4',
    name: 'Carlos V.',
    initials: 'CV',
    date: 'Hace 2 meses',
    text: 'Excelente café de Tarrazú y cocina honesta. Se nota el cariño en cada plato; ideal para trabajar un rato o venir el fin de semana.',
  },
]

const galleryPhotos = [
  {
    id: 'g1',
    src: '/brasa-cafe.png',
    alt: 'Mesa servida con gallo pinto y café de especialidad en Brasa',
    caption: 'Desayunos de la casa',
    span: 'gallery-item-wide',
  },
  {
    id: 'g2',
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',
    alt: 'Café chorreado de origen costarricense recién servido',
    caption: 'Café de Tarrazú',
    span: '',
  },
  {
    id: 'g3',
    src: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=85',
    alt: 'Espacio interior luminoso con mesas de madera en Barrio Escalante',
    caption: 'Nuestra mesa en Escalante',
    span: '',
  },
  {
    id: 'g4',
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85',
    alt: 'Platos preparados al momento con ingredientes frescos locales',
    caption: 'Cocina de temporada',
    span: '',
  },
  {
    id: 'g5',
    src: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85',
    alt: 'Taza de café artesanal servida con calma',
    caption: 'Extracción al momento',
    span: '',
  },
  {
    id: 'g6',
    src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85',
    alt: 'Ambiente cálido de cafetería y restaurante para compartir',
    caption: 'Un ratito con calma',
    span: 'gallery-item-wide',
  },
]

const money = (value: number) => `₡${value.toLocaleString('es-CR')}`

function getCostaRicaOpenStatus(): OpenStatus {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Costa_Rica',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now)

  const rawWeekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon'
  const weekday: DayKey = WEEK_ORDER.includes(rawWeekday as DayKey) ? (rawWeekday as DayKey) : 'Mon'
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '9') % 24
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0')
  const minutes = hour * 60 + minute

  const today = OPENING_HOURS[weekday]
  if (minutes >= today.open && minutes < today.close) {
    return {
      isOpen: true,
      text: `Abierto ahora · cierra a las ${today.closeLabel}`,
    }
  }

  if (minutes < today.open) {
    return {
      isOpen: false,
      text: `Cerrado · abre hoy a las ${today.openLabel}`,
    }
  }

  const nextDay = WEEK_ORDER[(WEEK_ORDER.indexOf(weekday) + 1) % WEEK_ORDER.length]
  const tomorrow = OPENING_HOURS[nextDay]
  return {
    isOpen: false,
    text: `Cerrado · abre mañana a las ${tomorrow.openLabel}`,
  }
}

export default function Page() {
  const [category, setCategory] = useState<Category>('Desayunos')
  const [cart, setCart] = useState<Cart>({})
  const [isOrderOpen, setIsOrderOpen] = useState(false)
  const [customer, setCustomer] = useState('')
  const [orderMode, setOrderMode] = useState<OrderMode>('Para llevar')
  const [notes, setNotes] = useState('')
  const [openStatus, setOpenStatus] = useState<OpenStatus | null>(null)

  useEffect(() => {
    setOpenStatus(getCostaRicaOpenStatus())
    const timer = window.setInterval(() => {
      setOpenStatus(getCostaRicaOpenStatus())
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const selected = useMemo(() => dishes.filter((dish) => cart[dish.id]), [cart])
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const total = selected.reduce((sum, dish) => sum + dish.price * cart[dish.id], 0)

  const changeQuantity = (id: string, amount: number) =>
    setCart((current) => {
      const next = { ...current, [id]: (current[id] || 0) + amount }
      if (next[id] <= 0) delete next[id]
      return next
    })

  const sendOrder = () => {
    const lines = selected.map((dish) => `${cart[dish.id]} × ${dish.name} — ${money(dish.price * cart[dish.id])}`)
    const message = [
      '¡Hola, Café & Cocina Brasa! Quiero hacer este pedido:',
      '',
      ...lines,
      '',
      `Total: ${money(total)}`,
      `Modalidad: ${orderMode}`,
      customer.trim() ? `Nombre: ${customer.trim()}` : '',
      notes.trim() ? `Notas: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    window.open(`https://wa.me/50600000000?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <main>
      <header className="site-header">
        <a href="#inicio" className="wordmark" aria-label="Café y Cocina Brasa, inicio">
          <span className="brand-mark">b.</span>
          <span>
            Café & Cocina
            <br />
            <small>BRASA · COSTA RICA</small>
          </span>
        </a>
        <nav aria-label="Navegación principal">
          <a href="#nosotros">Nuestra casa</a>
          <a href="#resenas">Reseñas</a>
          <a href="#galeria">Galería</a>
          <a href="#menu">Menú</a>
          <a href="#visitanos">Visítanos</a>
        </nav>
        <button className="header-order" onClick={() => setIsOrderOpen(true)}>
          <ShoppingBag size={17} /> <span>Tu pedido</span>
          {itemCount > 0 && <b>{itemCount}</b>}
        </button>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> CAFÉ DE ORIGEN · COCINA CON CALMA
          </p>
          <h1>
            Un buen día
            <br />
            empieza <em>en la mesa.</em>
          </h1>
          <p className="hero-description">Café costarricense, cocina honesta y ese ratito que siempre hace falta.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#menu">
              Ver menú y pedir <ArrowDown size={17} />
            </a>
            <a className="button-secondary" href="#visitanos">
              <MapPin size={17} /> Cómo llegar
            </a>
          </div>
          <div className="hero-hours">
            <span className={`live-status ${openStatus ? (openStatus.isOpen ? 'is-open' : 'is-closed') : ''}`} aria-live="polite">
              <span className="status-dot" aria-hidden="true" />
              {openStatus ? openStatus.text : 'Hoy, 7:00 a. m. – 6:00 p. m.'}
            </span>
            <span className="hours-divider" />
            <Clock3 size={16} />
            <span>San José, Costa Rica</span>
          </div>
        </div>
        <div className="hero-image-wrap">
          <Image
            src="/brasa-cafe.png"
            alt="Gallo pinto recién servido con café en una mesa de Brasa"
            fill
            priority
            className="hero-image"
            sizes="(max-width: 800px) 100vw, 54vw"
          />
          <div className="image-caption">
            <span>De aquí, hecho con cariño.</span>
            <span>San José, C. R.</span>
          </div>
        </div>
        <span className="hero-index">01 / 06</span>
      </section>

      <section className="story section-wrap" id="nosotros">
        <div className="story-copy">
          <p className="eyebrow">UN LUGAR PARA QUEDARSE</p>
          <h2>
            Lo sencillo,
            <br />
            <em>bien hecho.</em>
          </h2>
          <p>
            Brasa nació de una idea simple: servir rico, usar lo que da nuestra tierra y hacerte sentir como en casa. El café viene de fincas vecinas; lo demás, de la cocina de todos los días.
          </p>
          <a href="#menu" className="text-link">
            Conoce el menú <ArrowRight size={16} />
          </a>
        </div>
        <div className="story-images">
          <div className="story-photo story-photo-large">
            <Image
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85"
              alt="Interior luminoso y acogedor de una cafetería"
              fill
              sizes="(max-width: 700px) 70vw, 38vw"
            />
          </div>
          <div className="story-photo story-photo-small">
            <Image
              src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=700&q=85"
              alt="Barista preparando café de especialidad"
              fill
              sizes="(max-width: 700px) 45vw, 20vw"
            />
          </div>
          <span className="photo-note">Un café, sin prisa.</span>
        </div>
      </section>

      <section className="reviews-section" id="resenas">
        <div className="section-wrap">
          <div className="reviews-header">
            <div>
              <p className="eyebrow">
                <span /> LO QUE DICE LA GENTE
              </p>
              <h2>
                Reseñas en <em>Google.</em>
              </h2>
            </div>
            <div className="google-summary" aria-label="Calificación promedio 4.9 de 5 estrellas en Google">
              <div className="google-badge">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A11.99 11.99 0 0 0 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z" />
                  <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.28 6.62l4 3.1C6.23 6.87 8.88 4.76 12 4.76z" />
                </svg>
                <span>Google</span>
              </div>
              <div className="google-score">
                <strong>4.9</strong>
                <div>
                  <div className="review-stars" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} fill="#e5a93c" color="#e5a93c" />
                    ))}
                  </div>
                  <span>184 reseñas verificadas</span>
                </div>
              </div>
            </div>
          </div>

          <div className="reviews-grid">
            {reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="review-top">
                  <div className="review-author">
                    <span className="review-avatar" aria-hidden="true">
                      {review.initials}
                    </span>
                    <div>
                      <h3>{review.name}</h3>
                      <span>{review.date}</span>
                    </div>
                  </div>
                  <div className="review-stars" aria-label="5 de 5 estrellas">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} fill="#e5a93c" color="#e5a93c" />
                    ))}
                  </div>
                </div>
                <p className="review-text">“{review.text}”</p>
                <span className="review-source">Publicado en Google</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gallery-section section-wrap" id="galeria">
        <div className="gallery-header">
          <div>
            <p className="eyebrow">
              <span /> UN VISTAZO A NUESTRA MESA
            </p>
            <h2>
              Sabores y <em>momentos.</em>
            </h2>
          </div>
          <p className="gallery-subtitle">Café de finca, desayunos recién hechos y rincones pensados para conversar sin prisa.</p>
        </div>

        <div className="gallery-grid">
          {galleryPhotos.map((photo) => (
            <figure className={`gallery-item ${photo.span}`} key={photo.id}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="menu-heading section-wrap">
          <div>
            <p className="eyebrow">DE NUESTRA COCINA A TU MESA</p>
            <h2>
              Algo rico <em>te espera.</em>
            </h2>
          </div>
          <p>
            Precios en colones costarricenses.
            <br />
            Hecho al momento, todos los días.
          </p>
        </div>
        <div className="menu-content section-wrap">
          <div className="category-list" role="tablist" aria-label="Categorías del menú">
            {categories.map((item) => (
              <button
                key={item}
                role="tab"
                aria-selected={category === item}
                className={category === item ? 'category active' : 'category'}
                onClick={() => setCategory(item)}
              >
                {item}
                <span>{String(dishes.filter((dish) => dish.category === item).length).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
          <div className="dish-grid">
            {dishes
              .filter((dish) => dish.category === category)
              .map((dish) => (
                <article className="dish-card" key={dish.id}>
                  <div className="dish-image">
                    <Image
                      src={dish.image}
                      alt={dish.name}
                      fill
                      sizes="(max-width: 620px) 90vw, (max-width: 1000px) 45vw, 30vw"
                    />
                    {dish.tag && <span className="dish-tag">{dish.tag}</span>}
                  </div>
                  <div className="dish-info">
                    <div>
                      <h3>{dish.name}</h3>
                      <p>{dish.description}</p>
                    </div>
                    <div className="dish-bottom">
                      <strong>{money(dish.price)}</strong>
                      {cart[dish.id] ? (
                        <div className="quantity-control" aria-label={`Cantidad de ${dish.name}`}>
                          <button onClick={() => changeQuantity(dish.id, -1)} aria-label={`Quitar uno de ${dish.name}`}>
                            <Minus size={14} />
                          </button>
                          <span>{cart[dish.id]}</span>
                          <button onClick={() => changeQuantity(dish.id, 1)} aria-label={`Agregar uno de ${dish.name}`}>
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button className="add-button" onClick={() => changeQuantity(dish.id, 1)}>
                          <Plus size={15} /> Agregar
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      <section className="visit-section" id="visitanos">
        <div className="visit-inner section-wrap">
          <div className="visit-left">
            <p className="eyebrow">TE GUARDAMOS UN ESPACIO</p>
            <h2>
              Nos vemos
              <br />
              <em>en Brasa.</em>
            </h2>
            <div className="visit-details">
              <div>
                <MapPin size={19} />
                <p>
                  <strong>Ven a visitarnos</strong>
                  <br />
                  Barrio Escalante, 100 m este del Parque Francia, San José, Costa Rica
                </p>
              </div>
              <div>
                <Clock3 size={19} />
                <div>
                  <p>
                    <strong>Horario</strong>
                  </p>
                  {openStatus && (
                    <span className={`live-status live-status-dark ${openStatus.isOpen ? 'is-open' : 'is-closed'}`} aria-live="polite">
                      <span className="status-dot" aria-hidden="true" />
                      {openStatus.text}
                    </span>
                  )}
                  <p>
                    Lunes a sábado · 7:00 a. m. – 6:00 p. m.
                    <br />
                    Domingo · 8:00 a. m. – 3:00 p. m.
                  </p>
                </div>
              </div>
              <div className="visit-actions">
                <a
                  className="visit-action-btn"
                  href="https://maps.google.com/?q=Barrio+Escalante+San+Jose+Costa+Rica"
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin size={15} /> Google Maps <ExternalLink size={13} />
                </a>
                <a
                  className="visit-action-btn"
                  href="https://waze.com/ul?q=Barrio%20Escalante%20San%20Jose%20Costa%20Rica&navigate=yes"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation size={15} /> Abrir en Waze <ExternalLink size={13} />
                </a>
                <a
                  className="visit-action-btn visit-action-whatsapp"
                  href="https://wa.me/50600000000"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Escribir por WhatsApp"
                >
                  <WhatsAppIcon size={16} /> WhatsApp <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </div>

          <div className="visit-map-wrap">
            <iframe
              title="Mapa de ubicación de Café & Cocina Brasa en Barrio Escalante, San José"
              src="https://www.google.com/maps?q=Barrio+Escalante,+San+Jose,+Costa+Rica&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a href="#inicio" className="wordmark">
          <span className="brand-mark">b.</span>
          <span>
            Café & Cocina
            <br />
            <small>BRASA · COSTA RICA</small>
          </span>
        </a>
        <span>Demo de Restaurante con Pedidos a WhatsApp · Fali Digital</span>
        <a href="#inicio" className="back-top">
          Volver arriba ↑
        </a>
      </footer>

      {itemCount > 0 && (
        <button className="cart-bar" onClick={() => setIsOrderOpen(true)}>
          <span className="cart-bar-label">
            <ShoppingBag size={18} /> Ver pedido <b>({itemCount})</b>
          </span>
          <span>
            {money(total)} <ArrowRight size={17} />
          </span>
        </button>
      )}

      {isOrderOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOrderOpen(false)
          }}
        >
          <section className="order-drawer" role="dialog" aria-modal="true" aria-labelledby="order-title">
            <div className="drawer-header">
              <div>
                <p className="eyebrow">TU PEDIDO</p>
                <h2 id="order-title">A la mesa.</h2>
              </div>
              <button className="close-button" onClick={() => setIsOrderOpen(false)} aria-label="Cerrar pedido">
                <X />
              </button>
            </div>
            {selected.length ? (
              <>
                <div className="order-items">
                  {selected.map((dish) => (
                    <div className="order-item" key={dish.id}>
                      <div>
                        <h3>{dish.name}</h3>
                        <span>{money(dish.price)} c/u</span>
                      </div>
                      <div className="order-item-controls">
                        <button onClick={() => changeQuantity(dish.id, -1)} aria-label={`Quitar uno de ${dish.name}`}>
                          <Minus size={14} />
                        </button>
                        <span>{cart[dish.id]}</span>
                        <button onClick={() => changeQuantity(dish.id, 1)} aria-label={`Agregar uno de ${dish.name}`}>
                          <Plus size={14} />
                        </button>
                        <strong>{money(dish.price * cart[dish.id])}</strong>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="order-fields">
                  <div className="order-mode-group">
                    <span className="field-label">Modalidad</span>
                    <div className="order-mode-options" role="radiogroup" aria-label="Modalidad del pedido">
                      {orderModes.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          role="radio"
                          aria-checked={orderMode === mode}
                          className={orderMode === mode ? 'mode-pill active' : 'mode-pill'}
                          onClick={() => setOrderMode(mode)}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label>
                    Tu nombre <span>(opcional)</span>
                    <input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="¿Cómo te llamas?" />
                  </label>
                  <label>
                    Notas del pedido <span>(opcional)</span>
                    <textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Sin cebolla, poca sal, hora de retiro…"
                      rows={3}
                    />
                  </label>
                </div>
                <div className="drawer-total">
                  <span>Total</span>
                  <strong>{money(total)}</strong>
                </div>
                <button className="send-order" onClick={sendOrder}>
                  <span className="send-order-label">
                    <WhatsAppIcon size={18} /> Enviar pedido por WhatsApp
                  </span>
                  <ArrowRight size={18} />
                </button>
                <p className="order-footnote">El pedido se confirma por WhatsApp. No se realiza ningún cobro en línea.</p>
              </>
            ) : (
              <div className="empty-order">
                <ShoppingBag size={28} />
                <p>Tu pedido está vacío.</p>
                <button onClick={() => setIsOrderOpen(false)}>Volver al menú</button>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
