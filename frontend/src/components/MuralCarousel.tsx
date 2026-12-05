import { useEffect, useState } from 'react';
import type { Empreendedor } from '../types/api';
import { buildWhatsAppUrl, formatTipoAtendimento } from '../utils/contactHelpers';
import { getInitials, getPlaceholderGradient, sanitizeImageUrl } from '../utils/imageHelpers';
import { WhatsAppButton } from './WhatsAppButton';

interface MuralCarouselProps {
  empreendedores: Empreendedor[];
  onVerServicos: (emp: Empreendedor) => void;
}

export function MuralCarousel({ empreendedores, onVerServicos }: MuralCarouselProps) {
  const slides = empreendedores.slice(0, 8);
  const [index, setIndex] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (index >= slides.length && slides.length > 0) {
      setIndex(0);
    }
  }, [index, slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || pausado) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, pausado]);

  if (slides.length === 0) {
    return (
      <div className="hero-banner">
        <div>
          <span className="hero-eyebrow">Diretório verificado de Niterói e região</span>
          <h1>Mural de Empreendedores Locais</h1>
          <p>
            Descubra negócios verificados perto de você. Todos os perfis passam por
            moderação antes da publicação.
          </p>
        </div>
      </div>
    );
  }

  const atual = slides[index] || slides[0];
  const imgUrl = sanitizeImageUrl(atual.imagemUrl);
  const whatsUrl = buildWhatsAppUrl(atual.telefone, atual.nomeNegocio);

  function anterior() {
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function proximo() {
    setIndex((prev) => (prev + 1) % slides.length);
  }

  return (
    <div
      className="mural-carousel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <div className="carousel-info">
        <span className="hero-eyebrow">Destaques do seu bairro • Vizin</span>
        <div className="carousel-badges">
          <span className="badge badge-ramo">{atual.ramoAtuacao}</span>
          <span className="badge badge-carousel-mode">
            {formatTipoAtendimento(atual.tipoAtendimento)}
          </span>
        </div>
        <h1 className="carousel-title">{atual.nomeNegocio}</h1>
        <p className="carousel-meta">
          Por <strong>{atual.nome}</strong> • {atual.localizacao}
        </p>

        <div className="carousel-actions">
          <button
            type="button"
            className="btn btn-primary btn-card-action"
            onClick={() => onVerServicos(atual)}
          >
            Ver serviços
          </button>
          {whatsUrl && (
            <WhatsAppButton href={whatsUrl} nomeNegocio={atual.nomeNegocio} />
          )}
        </div>

        {slides.length > 1 && (
          <div className="carousel-controls">
            <div className="carousel-dots" role="tablist" aria-label="Empreendedores em destaque">
              {slides.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Ver destaque ${item.nomeNegocio}`}
                  className={i === index ? 'carousel-dot active' : 'carousel-dot'}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <div className="carousel-arrows">
              <button
                type="button"
                className="carousel-arrow"
                aria-label="Empreendedor anterior"
                onClick={anterior}
              >
                ‹
              </button>
              <button
                type="button"
                className="carousel-arrow"
                aria-label="Próximo empreendedor"
                onClick={proximo}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="carousel-media">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={`Foto de ${atual.nomeNegocio}`}
            className="carousel-image"
          />
        ) : (
          <div
            className="carousel-placeholder"
            style={{ background: getPlaceholderGradient(atual.nomeNegocio) }}
          >
            <span className="placeholder-initials">{getInitials(atual.nomeNegocio)}</span>
            <span className="placeholder-caption">{atual.ramoAtuacao}</span>
          </div>
        )}
      </div>
    </div>
  );
}
