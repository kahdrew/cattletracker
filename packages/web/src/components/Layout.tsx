import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/cattle', label: 'Cattle', icon: '🐄' },
  { path: '/breeding', label: 'Breeding', icon: '💕' },
  { path: '/pregnancies', label: 'Pregnancies', icon: '🤰' },
  { path: '/nutrition', label: 'Nutrition', icon: '🌾' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-ranch-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-xl font-bold tracking-tight">
              CattleTracker
            </Link>
            <div className="hidden md:flex space-x-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-ranch-700 text-white'
                      : 'text-ranch-100 hover:bg-ranch-700'
                  }`}
                >
                  <span className="mr-1">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        {/* Mobile nav */}
        <div className="md:hidden flex overflow-x-auto px-2 pb-2 space-x-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium ${
                location.pathname === item.path
                  ? 'bg-ranch-700 text-white'
                  : 'text-ranch-100 hover:bg-ranch-700'
              }`}
            >
              <span className="mr-1">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
