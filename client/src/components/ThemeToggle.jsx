import { useEffect, useState } from 'react';

const initialTheme = () =>
  localStorage.getItem('ft_theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export default function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('ft_theme', next);
    setTheme(next);
  };

  return (
    <button className="btn-ghost" onClick={toggle} aria-label="Toggle dark mode">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
