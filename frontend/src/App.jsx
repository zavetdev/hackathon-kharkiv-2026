import { useEffect, useState } from "react";
import {
  Ambulance, ArrowDown, ArrowUp, ExternalLink, Flame, Heart,
  MapPin, Menu, Phone, Shield, Siren, X,
} from "lucide-react";
import PlacesMap from "./PlacesMap";
import skyline from "./assets/kharkiv.webp";
import "./App.css";

const sections = [
  { id: "home", name: "Головна" },
  { id: "map", name: "Мапа" },
  { id: "contacts", name: "Контакти" },
  { id: "about", name: "Про проєкт" },
];

const services = [
  { number: "101", name: "Служба порятунку", icon: Siren, color: "red" },
  { number: "102", name: "Поліція", icon: Shield, color: "blue" },
  { number: "103", name: "Швидка допомога", icon: Ambulance, color: "green" },
  { number: "104", name: "Газова служба", icon: Flame, color: "amber" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(window.location.hash || "#home");

  useEffect(() => {
    function updateActive() {
      setActive(window.location.hash || "#home");
      setOpen(false);
    }
    window.addEventListener("hashchange", updateActive);
    return () => window.removeEventListener("hashchange", updateActive);
  }, []);

  return (
    <header className="site-header">
      <div className="container navbar navbar-expand-md">
        <a href="#home" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><Heart size={23} fill="currentColor" /></span>
          Поруч
        </a>
        <div className="city"><MapPin size={18} /> Харків</div>
        <button
          type="button"
          className="btn d-md-none menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? "Закрити меню" : "Відкрити меню"}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={`navbar-collapse collapse ${open ? "show" : ""}`} aria-label="Розділи">
          <div className="navbar-nav">
            {sections.map(({ id, name }) => (
              <a
                key={id}
                className="nav-link"
                href={`#${id}`}
                aria-current={active === `#${id}` ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {name}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}

function Contacts() {
  return (
    <section id="contacts" aria-labelledby="contacts-heading">
      <h2 id="contacts-heading">Екстрені служби</h2>
      <div className="row row-cols-2 row-cols-lg-4 g-3">
        {services.map(({ number, name, icon: Icon, color }) => (
          <div className="col" key={number}>
            <a href={`tel:${number}`} className="service h-100">
              <span className={`service-icon ${color}`}><Icon size={22} /></span>
              <span className="service-label">
                <strong>{number}</strong>
                {name}
              </span>
              <Phone className="call" size={18} />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div id="home">
      <Header />
      <main className="container">
        <section className="hero" aria-labelledby="hero-heading">
          <img src={skyline} alt="" className="skyline" />
          <div className="hero-content">
            <h1 id="hero-heading">Допомога поруч</h1>
            <p>Укриття, притулки та контакти екстрених служб Харкова на одному сайті.</p>
            <a className="btn btn-dark" href="#map">До мапи <ArrowDown size={18} /></a>
          </div>
        </section>
        <PlacesMap />
        <Contacts />
        <section id="about" className="row gy-3" aria-labelledby="about-heading">
          <h2 id="about-heading" className="col-md-4">Про проєкт</h2>
          <div className="col-md-8">
            <p>«Поруч» — проєкт для мешканців і гостей Харкова. На мапі можна вибрати категорію та натиснути на позначку, щоб побачити адресу.</p>
            <p>Усі точки на мапі тестові. Їх не можна використовувати для пошуку безпечного місця.</p>
            <a className="source" href="https://bezpeka.dsns.gov.ua/contacts" target="_blank" rel="noreferrer">
              Контакти на сайті ДСНС <ExternalLink size={16} />
            </a>
          </div>
        </section>
      </main>
      <footer className="container d-flex justify-content-between align-items-center">
        <span>Поруч · Харків</span>
        <a href="#home">Нагору <ArrowUp size={16} /></a>
      </footer>
    </div>
  );
}
