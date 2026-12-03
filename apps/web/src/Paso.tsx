import { useId, type ReactNode } from 'react';

interface Props {
  numero: number; titulo: string; resumen?: string; abierto: boolean;
  onAlternar: () => void; id?: string; children: ReactNode;
}

export function Paso({ numero, titulo, resumen, abierto, onAlternar, id, children }: Props) {
  const cuerpo = useId();
  return (
    <div className={`paso${abierto ? ' paso--abierto' : ''}`} id={id}>
      <h2 className="paso__titulo">
        <button type="button" className="paso__boton" aria-expanded={abierto} aria-controls={cuerpo} onClick={onAlternar}>
          <span className="paso__numero" aria-hidden="true">{numero}</span>
          <span className="paso__texto">
            <span className="paso__nombre"><span className="sr-only">{numero} · </span>{titulo}</span>
            {resumen && <span className="paso__resumen">{resumen}</span>}
          </span>
          <span className="paso__flecha" aria-hidden="true">▾</span>
        </button>
      </h2>
      <div id={cuerpo} className="paso__cuerpo">{abierto && children}</div>
    </div>
  );
}
