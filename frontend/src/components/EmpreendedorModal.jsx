import { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  buildInstagramLink,
  buildWhatsAppUrl,
  formatTipoAtendimento,
  sanitizeExternalUrl
} from '../utils/contactHelpers';

export function EmpreendedorModal({ empreendedor, onClose, onFiltrarServicos }) {
  const [detalhes, setDetalhes] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const empId = empreendedor?.empreendedorId || empreendedor?.id;
  const precisaBuscar = Boolean(
    empId && (!empreendedor?.telefone || !empreendedor?.email || !empreendedor?.ramoAtuacao)
  );

  useEffect(() => {
    if (!empreendedor) return;
    function handleEsc(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [empreendedor, onClose]);

  useEffect(() => {
    setDetalhes(null);
    if (!precisaBuscar) {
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

  const dados = detalhes ? { ...empreendedor, ...detalhes } : empreendedor;
  const nomeResponsavel = dados.nome || dados.nomeEmpreendedor;
  const whatsUrl = buildWhatsAppUrl(dados.telefone, dados.nomeNegocio);
  const insta = buildInstagramLink(dados.instagram);
  const siteUrl = sanitizeExternalUrl(dados.sitePortfolio);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-badges">
              {dados.ramoAtuacao && (
                <span className="badge badge-ramo">{dados.ramoAtuacao}</span>
              )}
              <span className="badge badge-attendance">
                {formatTipoAtendimento(dados.tipoAtendimento)}
              </span>
            </div>
            <h2>{dados.nomeNegocio}</h2>
            <p className="card-subtitle">Responsável: {nomeResponsavel}</p>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <dl className="meta-list">
          <div>
            <dt>Localização</dt>
            <dd>{dados.localizacao}</dd>
          </div>
          <div>
            <dt>Telefone / WhatsApp</dt>
            <dd>
              {dados.telefone ? (
                whatsUrl ? (
                  <a
                    href={whatsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-link"
                  >
                    {dados.telefone} ↗
                  </a>
                ) : (
                  dados.telefone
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
              {dados.email ? (
                <a href={`mailto:${dados.email}`} className="inline-link">
                  {dados.email}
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

        <div className="card-actions-row">
          {whatsUrl && (
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              Chamar no WhatsApp
            </a>
          )}
          {onFiltrarServicos && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                onFiltrarServicos({
                  id: empId,
                  nomeNegocio: dados.nomeNegocio
                });
                onClose();
              }}
            >
              Ver todos os serviços deste negócio
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
