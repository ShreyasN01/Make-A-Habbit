'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CheckSquare, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/habits', label: 'Habits', icon: CheckSquare },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 rounded-md p-2 text-sm font-medium transition-colors',
                isActive ? 'text-accent-foreground bg-accent/20' : 'text-muted-foreground hover:bg-accent/10'
              )}
            >
              <item.icon className={cn('h-6 w-6', isActive ? 'text-accent' : '')} />
              <span className={cn(isActive ? 'text-accent' : '')}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
