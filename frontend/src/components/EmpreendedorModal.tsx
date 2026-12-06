import { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Empreendedor, EmpreendedorFiltro, Servico } from '../types/api';
import { sanitizeImageUrl } from '../utils/imageHelpers';
import { WhatsAppButton } from './WhatsAppButton';
import {
  buildGoogleMapsUrl,
  buildInstagramLink,
  buildPhoneLink,
  buildWhatsAppUrl,
  formatTipoAtendimento,
  sanitizeExternalUrl
} from '../utils/contactHelpers';

interface EmpreendedorModalProps {
  empreendedor: Empreendedor | Servico | null;
  onClose: () => void;
  onFiltrarServicos?: (emp: EmpreendedorFiltro) => void;
}

export function EmpreendedorModal({
  empreendedor,
  onClose,
  onFiltrarServicos
}: EmpreendedorModalProps) {
  const [detalhes, setDetalhes] = useState<Empreendedor | null>(null);
  const [carregando, setCarregando] = useState(false);

  const empId = empreendedor
    ? 'empreendedorId' in empreendedor
      ? empreendedor.empreendedorId
      : empreendedor.id
    : undefined;

  const precisaBuscar = Boolean(
    empId && (!empreendedor?.telefone || !empreendedor?.email || !empreendedor?.ramoAtuacao)
  );

  useEffect(() => {
    if (!empreendedor) return;
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [empreendedor, onClose]);

  useEffect(() => {
    setDetalhes(null);
    if (!precisaBuscar || !empId) {
      setCarregando(false);
      return;
    }

    let ativo = true;
    setCarregando(true);
    api
      .buscarEmpreendedorPorId(empId)
      .then((res) => {
        if (ativo) setDetalhes(res);
      })
      .catch(() => {})
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [empId, precisaBuscar]);

  if (!empreendedor) return null;

  const nomeResponsavel =
    detalhes?.nome ??
    ('nome' in empreendedor ? empreendedor.nome : empreendedor.nomeEmpreendedor) ??
    'Não informado';
  const nomeNegocio = detalhes?.nomeNegocio ?? empreendedor.nomeNegocio;
  const ramoAtuacao = detalhes?.ramoAtuacao ?? empreendedor.ramoAtuacao;
  const tipoAtendimento = detalhes?.tipoAtendimento ?? empreendedor.tipoAtendimento;
  const localizacao = detalhes?.localizacao ?? empreendedor.localizacao;
  const telefone = detalhes?.telefone ?? empreendedor.telefone;
  const email = detalhes?.email ?? empreendedor.email;
  const instagram = detalhes?.instagram ?? empreendedor.instagram;
  const sitePortfolio = detalhes?.sitePortfolio ?? empreendedor.sitePortfolio;

  const telUrl = buildPhoneLink(telefone);
  const mapsUrl = buildGoogleMapsUrl(localizacao, tipoAtendimento);
  const whatsUrl = buildWhatsAppUrl(telefone, nomeNegocio);
  const insta = buildInstagramLink(instagram);
  const siteUrl = sanitizeExternalUrl(sitePortfolio);
  const imagemUrl = sanitizeImageUrl(
    detalhes?.imagemUrl ??
      ('empreendedorId' in empreendedor ? empreendedor.imagemEmpreendedor : empreendedor.imagemUrl)
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        {imagemUrl && (
          <div className="modal-cover-wrap">
            <img src={imagemUrl} alt={`Foto de ${nomeNegocio}`} className="modal-cover-img" />
          </div>
        )}
        <div className="modal-header">
          <div>
            <div className="modal-badges">
              {ramoAtuacao && <span className="badge badge-ramo">{ramoAtuacao}</span>}
              <span className="badge badge-attendance">
                {formatTipoAtendimento(tipoAtendimento)}
              </span>
            </div>
            <h2>{nomeNegocio}</h2>
            <p className="card-subtitle">Responsável: {nomeResponsavel}</p>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <dl className="meta-list">
          <div>
            <dt>Localização</dt>
            <dd>
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                  title="Abrir localização no Google Maps"
                >
                  {localizacao} ↗
                </a>
              ) : (
                localizacao
              )}
            </dd>
          </div>
          <div>
            <dt>Telefone</dt>
            <dd>
              {telefone ? (
                telUrl ? (
                  <a href={telUrl} className="inline-link" title="Ligar para este número">
                    {telefone}
                  </a>
                ) : (
                  telefone
                )
              ) : (
                <span className="muted-text">
                  {carregando ? 'Carregando...' : 'Não informado'}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>
              {email ? (
                <a href={`mailto:${email}`} className="inline-link">
                  {email}
                </a>
              ) : (
                <span className="muted-text">
                  {carregando ? 'Carregando...' : 'Não informado'}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>Instagram</dt>
            <dd>
              {insta ? (
                <a
                  href={insta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  {insta.handle} ↗
                </a>
              ) : (
                <span className="muted-text">Não informado</span>
              )}
            </dd>
          </div>
          <div>
            <dt>Site / Portfólio</dt>
            <dd>
              {siteUrl ? (
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  Acessar link ↗
                </a>
              ) : (
                <span className="muted-text">Não informado</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="card-footer-compact modal-actions-compact">
          {onFiltrarServicos && empId && (
            <button
              type="button"
              className="btn btn-secondary btn-card-action"
              onClick={() => {
                onFiltrarServicos({
                  id: empId,
                  nomeNegocio
                });
                onClose();
              }}
            >
              Ver serviços deste negócio
            </button>
          )}
          {whatsUrl && (
            <WhatsAppButton href={whatsUrl} nomeNegocio={nomeNegocio} />
          )}
        </div>
      </div>
    </div>
  );
}
