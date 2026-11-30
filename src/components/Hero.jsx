import './Hero.css'

export default function Hero() {
  return (
    <section className="hero" id="hero">
      <div className="hero-bg">
        <div className="hero-overlay" />
        <img
          src="/header.jpeg"
          alt="Grand Vitara off-road"
          className="hero-img"
        />
      </div>

      <div className="container hero-content">
        <div className="hero-badge">הקהילה הרשמית מאז 2016</div>
        <h1>
          קהילת בעלי<br />
          <span>גרנד ויטרה 2006-2015</span><br />
          בישראל
        </h1>
        <p>
          מאגר המידע המקיף ביותר לבעלי גרנד ויטרה בישראל.<br />
          טיפולים, חלקים, מדריכי DIY, וקהילה תומכת.
        </p>
        <div className="hero-buttons">
          <a
            href="https://grandvitara.pages.dev/"
            className="btn-primary btn-links"
            target="_blank"
            rel="noopener noreferrer"
          >
            🔗 אתר הקישורים של המועדון
          </a>
        </div>
      </div>

      <div className="hero-scroll">
        <span>↓</span>
      </div>
    </section>
  )
}
