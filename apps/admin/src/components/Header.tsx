'use client';

interface HeaderProps {
  title: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  adminEmail?: string;
}

export default function Header({ title, breadcrumbs, adminEmail }: HeaderProps) {
  const initials = adminEmail
    ? adminEmail.slice(0, 2).toUpperCase()
    : 'AD';

  return (
    <header
      className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 flex-shrink-0"
      style={{ minHeight: '60px' }}
    >
      {/* Left: Title + breadcrumb */}
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
            {breadcrumbs.map((bc, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span>/</span>}
                {bc.href ? (
                  <a href={bc.href} className="hover:text-sawaarifly-navy transition-colors">
                    {bc.label}
                  </a>
                ) : (
                  <span className="text-gray-500">{bc.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-base font-bold" style={{ color: '#0F1729' }}>
          {title}
        </h1>
      </div>

      {/* Right: notification + user */}
      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <div className="relative cursor-pointer">
          <span className="text-xl">🔔</span>
          <span
            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
            style={{ background: '#D94452' }}
          />
        </div>

        {/* Admin user info */}
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs text-white font-black flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #1B2D4F, #E8913A)' }}
          >
            {initials}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-bold" style={{ color: '#0F1729' }}>
              {adminEmail ? adminEmail.split('@')[0] : 'Admin'}
            </div>
            <div className="text-xs" style={{ color: '#8E95A4' }}>
              Super Admin
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
