import './marqueeText.css';

export default function MarqueeText() {
  return (
    <section
      aria-label="Fe que inspira, esperanza que nos une, una casa para todos"
      className="border-y border-white/10 bg-primary py-4 text-white"
      tabIndex={0}
    >
      <div className="home-marquee" aria-hidden="true">
        <div className="home-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy}>FE QUE INSPIRA <i>✦</i> ESPERANZA QUE NOS UNE <i>✦</i> UNA CASA PARA TODOS <i>✦</i></span>
          ))}
        </div>
      </div>
    </section>
  );
}
