import { useState } from 'react';
import {
  House,
  Box,
  Scissors,
  Microscope,
  GraduationCap,
  ClipboardCheck,
  Folders,
  ChartNoAxesColumn,
  BookOpen,
  Search,
  Menu,
  X,
  ArrowUpRight,
  Bookmark,
  Info,
  CircleHelp,
} from 'lucide-react';
import { Tool } from '../Guide';
const links = [
  ['/', House, 'Home'],
  ['/explorer', Box, 'Anatomy Explorer'],
  ['/dissection', Scissors, 'Virtual Dissection'],
  ['/labs', Microscope, 'Biology Labs'],
  ['/university', GraduationCap, 'Medical University'],
  ['/assessments', ClipboardCheck, 'Assessments'],
  ['/workspace', Folders, 'My Workspace'],
  ['/coverage', ChartNoAxesColumn, 'Coverage'],
  ['/sources', BookOpen, 'Scientific Sources'],
];
const offline =
  import.meta.env.MODE === 'standalone' || import.meta.env.BASE_URL !== '/';
export const locationPath = () =>
  (offline ? location.hash.slice(1) : location.pathname).replace(/\/$/, '') ||
  '/';
export const href = (path) => (offline ? '#' + path : path);
export function Shell({ path, to, show, work, openLab, children }) {
  const [menu, set] = useState(false);
  const dest = path.split('/')[1];
  const action = (fn) => () => {
    set(false);
    fn();
  };
  const nav = links.map(([url, Icon, title], i) => (
    <div className="navline" key={url}>
      {i === 0 && <span>DISCOVER</span>}
      {i === 4 && <span>LEARN</span>}
      {i === 7 && <span>REFERENCE</span>}
      <a
        aria-current={url.split('/')[1] === dest ? 'page' : undefined}
        title={title}
        aria-label={title}
        href={href(url)}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          set(false);
          to(url);
        }}
      >
        <Icon />
        <b>{title}</b>
      </a>
    </div>
  ));
  const quick = [
    ['Library', BookOpen, () => show('Library')],
    ['Labs', Microscope, () => openLab('BioScale')],
    ['Quizzes', GraduationCap, () => show('Quizzes')],
    ['Saved', Bookmark, () => show('Saved')],
  ];
  return (
    <div
      className={'frame ' + (work ? 'bench ' : '') + (menu ? 'menuOpen' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') set(false);
      }}
    >
      <header className="topline">
        <button className="logo" onClick={action(() => to('/'))}>
          <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
          Anatomia <span className="infinity">∞</span>
        </button>
        <button
          className="finder"
          aria-label="Search structures, systems and more"
          onClick={action(() => show('Search'))}
        >
          <Search />
          <span>Search structures, systems and more</span>
          <kbd aria-hidden="true">/</kbd>
        </button>
        <div className="quick">
          {work ? (
            quick.map(([title, I, fn]) => (
              <Tool key={title} title={title} onClick={action(fn)}>
                <I />
              </Tool>
            ))
          ) : (
            <>
              <button onClick={() => show('Saved')}>
                <Bookmark />
                Saved
              </button>
              <button onClick={() => show('Library')}>
                <BookOpen />
                Library
              </button>
            </>
          )}
        </div>
        <Tool
          title="Explorer help"
          onClick={action(() => show('Explorer help'))}
        >
          <CircleHelp />
        </Tool>
        <button
          title="My study space"
          className="avatar"
          onClick={action(() => to('/workspace'))}
        >
          SJ
        </button>
        <Tool
          title="Navigation menu"
          className="mobileNav"
          aria-expanded={menu}
          onClick={() => set(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </Tool>
      </header>
      {menu && (
        <button
          className="veil"
          aria-label="Dismiss menu"
          onClick={() => set(false)}
        />
      )}
      <nav aria-label="Main" className="rail">
        {nav}
        {menu && (
          <div className="quickMobile">
            {quick.map(([title, I, fn]) => (
              <button key={title} onClick={action(fn)}>
                <I />
                {title}
              </button>
            ))}
          </div>
        )}
        <div className="railBottom">
          <button onClick={action(() => show('About'))} title="About Anatomia">
            <Info />
            <span>Anatomia 2.0</span>
          </button>
          <a href="https://sumitjagtap.dev" target="_blank" rel="noreferrer">
            Built by Sumit Jagtap <ArrowUpRight size={14} />
          </a>
        </div>
      </nav>
      <div className="content" key={work ? 'viewer' : path}>
        {children}
      </div>
    </div>
  );
}
