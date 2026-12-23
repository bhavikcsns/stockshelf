import Logo from '../components/Logo';

export default function AuthLayout({ title, intro, children, footer }) {
  return (
    <div className="auth">
      <section className="auth-side" aria-hidden="true">
        <Logo />
        <div className="auth-shelf">
          <p className="auth-pitch">Know what's on the shelf and what's about to go off.</p>
          <ul className="auth-tags">
            <li className="tag tag-ok">Shimla Apples 1kg<span>25 days left</span></li>
            <li className="tag tag-soon">Fresh Curd 500g<span>4 days left</span></li>
            <li className="tag tag-expired">Spinach Bunch<span>Expired 2 days ago</span></li>
          </ul>
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <h1>{title}</h1>
          <p className="auth-intro">{intro}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </div>
  );
}
