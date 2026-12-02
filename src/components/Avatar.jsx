const TONS = ['#1f6f4a', '#2370cd', '#9a5b00', '#6a4ce2', '#b3292a', '#0f7d8c'];

function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

// Cor fixa por pessoa, calculada a partir do nome
function corDoNome(nome = '') {
  let hash = 0;
  for (const c of nome) hash = (hash * 31 + c.charCodeAt(0)) % 997;
  return TONS[hash % TONS.length];
}

export default function Avatar({ nome, size = 32 }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38, background: corDoNome(nome) }}
      aria-hidden="true"
    >
      {iniciais(nome)}
    </span>
  );
}
