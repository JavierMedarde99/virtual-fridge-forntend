import { BookOpen, ChefHat, Settings, ShoppingBasket } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';

const tabs = [
  { to: '/pantry', label: 'Nevera', icon: ChefHat },
  { to: '/shopping', label: 'Lista', icon: ShoppingBasket },
  { to: '/recipes', label: 'Recetas', icon: BookOpen },
] as const;

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center justify-between px-4 py-3">
          <Link to="/pantry" className="text-lg font-bold text-neutral-900">
            Nevera
          </Link>
          <Link
            to="/settings"
            aria-label="Ajustes"
            className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-24 pt-4">
        <Outlet />
      </main>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white"
      >
        <div className="mx-auto grid w-full max-w-md grid-cols-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-2 text-xs font-medium',
                    isActive ? 'text-green-800' : 'text-neutral-600 hover:text-neutral-900',
                  )
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {tab.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
