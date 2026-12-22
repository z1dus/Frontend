import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="app-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <h5 className="fw-bold">NO PAIN, NO GAIN</h5>
            <p className="footer-muted">Персональные программы тренировок и сбалансированного питания для достижения ваших целей.</p>
          </div>
          <div className="col-6 col-md-3">
            <h6>Навигация</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/catalog">Каталог</Link></li>
              <li className="mb-2"><Link to="/about">О нас</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h6>Начните сегодня</h6>
            <p className="footer-muted">Подберите программу под свою цель.</p>
            <Link className="btn btn-primary" to="/order">Оставить заявку</Link>
          </div>
        </div>
        <hr />
        <div className="small footer-muted">© {new Date().getFullYear()} No Pain, No Gain. Учебный проект.</div>
      </div>
    </footer>
  );
}
