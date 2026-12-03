import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Icon from './Icon';
import { useTheme } from '../hooks/useTheme';

const sections = [
  {
    title: 'Trabalhos',
    links: [
      { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
      { to: '/tccs', label: 'TCCs', icon: 'tcc' },
      { to: '/quadro', label: 'Quadro de status', icon: 'board' },
    ],
  },
  {
    title: 'Cadastros',
    links: [
      { to: '/alunos', label: 'Alunos', icon: 'aluno' },
      { to: '/professores', label: 'Professores', icon: 'professor' },
      { to: '/cursos', label: 'Cursos', icon: 'curso' },
      { to: '/departamentos', label: 'Departamentos', icon: 'departamento' },
      { to: '/unidades', label: 'Unidades acadêmicas', icon: 'unidade' },
    ],
  },
];

export default function Layout() {
  const [theme, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="app">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <img className="brand-logo" src="/logo-ufla.png" alt="UFLA" />
          <div>
            <strong>Gestão de TCCs</strong>
            <span>UFLA · Programação Web</span>
          </div>
        </div>

        {sections.map((section) => (
          <nav key={section.title}>
            <div className="nav-section">{section.title}</div>
            {section.links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="nav-link" onClick={() => setMenuOpen(false)}>
                <Icon name={link.icon} />
                {link.label}
              </NavLink>
            ))}
          </nav>
        ))}

        <div className="sidebar-footer">
          <button className="nav-link theme-toggle" onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
        </div>
      </aside>

      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <main className="main">
        <div className="topbar-mobile">
          <button className="btn btn-icon" aria-label="Abrir menu" onClick={() => setMenuOpen((o) => !o)}>
            <Icon name="menu" />
          </button>
          <strong>Gestão de TCCs</strong>
        </div>
        <Outlet />
      </main>
    </div>
  );
}