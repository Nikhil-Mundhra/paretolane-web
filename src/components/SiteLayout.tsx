import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Cpu,
  Globe2,
  Layers,
  Menu,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { CorridorBrandMark } from './CorridorBrandMark';
import {
  PRIMARY_NAV_ITEMS,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface SiteLayoutProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
  children: React.ReactNode;
}

export function SiteLayout({ currentRoute, onNavigate, children }: SiteLayoutProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  const [isWide, setIsWide] = useState(true);
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const lastHeaderWidthRef = useRef(0);

  // Measure whether brand + links + actions fit inline without hard-coded breakpoints
  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu || typeof window === 'undefined') return;

    const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');

    const syncLayout = (forceMeasure = false) => {
      const currentWidth = header.clientWidth;
      if (!forceMeasure && !header.classList.contains('is-wide') && currentWidth <= lastHeaderWidthRef.current) {
        return;
      }
      lastHeaderWidthRef.current = currentWidth;

      const wasOpen =
        supportsPopover && menu.hasAttribute('popover') && menu.matches(':popover-open');

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        setIsWide(true);
        setFallbackOpen(false);
      } else {
        header.classList.remove('is-wide');
        if (supportsPopover) {
          menu.setAttribute('popover', 'auto');
          if (wasOpen) {
            try {
              (menu as HTMLElement & { showPopover?: () => void }).showPopover?.();
            } catch {
              // Ignore if popover cannot be re-opened during transition
            }
          }
        }
        setIsWide(false);
      }

      window.requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncLayout(true);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => syncLayout(false));
    observer.observe(header);
    observer.observe(menu);

    return () => observer.disconnect();
  }, []);

  const closeMenuIfCollapsed = () => {
    setFallbackOpen(false);
    const menu = menuRef.current;
    if (menu && menu.hasAttribute('popover')) {
      try {
        (menu as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
      } catch {
        // Ignore when already closed
      }
    }
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: PageRoute,
    scenario?: ComingSoonScenarioId | null
  ) => {
    e.preventDefault();
    closeMenuIfCollapsed();
    onNavigate(route, scenario);
  };

  const handleMenuButtonClick = () => {
    const supportsPopover =
      typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
    if (!supportsPopover) {
      setFallbackOpen((prev) => !prev);
    }
  };

  return (
    <div className="ds-site-shell">
      <header ref={headerRef} className={`ds-navbar site-header ${isWide ? 'is-wide' : ''}`}>
        <div ref={innerRef} className="ds-nav-inner header-inner">
          <a
            href="/"
            className="ds-brand"
            aria-label="ParetoLane Home"
            aria-current={currentRoute === '/' ? 'page' : undefined}
            onClick={(e) => handleNavClick(e, '/')}
          >
            <CorridorBrandMark size={28} />
            <span className="ds-brand-text">ParetoLane.</span>
          </a>

          <nav className="ds-site-nav" aria-label="Primary">
            <button
              type="button"
              className="ds-menu-button"
              aria-controls="site-menu"
              onClick={handleMenuButtonClick}
              {...({ popovertarget: 'site-menu', popovertargetaction: 'toggle' } as Record<
                string,
                string
              >)}
            >
              {fallbackOpen ? (
                <X size={16} aria-hidden="true" />
              ) : (
                <Menu size={16} aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>

            <ul
              ref={menuRef}
              id="site-menu"
              className={`ds-site-menu ${fallbackOpen ? 'is-fallback-open' : ''}`}
            >
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isCurrent = currentRoute === item.path;
                return (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      className="ds-nav-link"
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={(e) => handleNavClick(e, item.path, null)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ds-nav-actions">
            <span className="ds-coming-soon-pill">
              <Clock size={12} aria-hidden="true" />
              <span>Coming Soon</span>
            </span>
            <a
              href="/contact"
              className="ds-cta-pill"
              aria-current={currentRoute === '/contact' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, '/contact', null)}
            >
              <span>Contact Us</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="ds-page-main">{children}</main>

      <footer className="ds-footer ds-deferred-section">
        <div className="ds-container">
          <div className="ds-footer-top">
            <div className="ds-footer-left">
              <div className="ds-footer-brand">
                <CorridorBrandMark size={26} />
                <strong>ParetoLane</strong>
              </div>
              <p className="ds-footer-tagline">
                The Autonomous Cargo Rerouting &amp; Customs Engine — engineering formal trust
                across physical freight links, from Mumbai maritime gates and Fujairah rail bridges
                to European cold-chain hubs.
              </p>
              <div className="ds-social-squircles" aria-label="Architecture modules">
                <a
                  href="/twin"
                  title="Live Digital Twin (Coming Soon)"
                  className="ds-squircle"
                  onClick={(e) => handleNavClick(e, '/twin', null)}
                >
                  <Globe2 size={16} aria-hidden="true" />
                </a>
                <a
                  href="/capabilities"
                  title="Capabilities"
                  className="ds-squircle"
                  onClick={(e) => handleNavClick(e, '/capabilities')}
                >
                  <Cpu size={16} aria-hidden="true" />
                </a>
                <a
                  href="/pipeline-sla"
                  title="Pipeline SLA"
                  className="ds-squircle"
                  onClick={(e) => handleNavClick(e, '/pipeline-sla')}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                </a>
                <a
                  href="/case-studies"
                  title="Case Studies"
                  className="ds-squircle"
                  onClick={(e) => handleNavClick(e, '/case-studies')}
                >
                  <Layers size={16} aria-hidden="true" />
                </a>
                <a
                  href="/briefs"
                  title="Research Briefs"
                  className="ds-squircle"
                  onClick={(e) => handleNavClick(e, '/briefs')}
                >
                  <Terminal size={16} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="ds-footer-offices">
              <div className="ds-office">
                <strong>UAE: KIZAD &amp; Fujairah Hub</strong>
                <span>Maqta Gateway ATLP, AD Ports &amp; Dubai Trade Mirsal 2 Bridge</span>
              </div>
              <div className="ds-office">
                <strong>Oman: Sohar &amp; Salalah Gateway</strong>
                <span>Al Wajajah Sealed e-TIR, Oman Bayan Green Corridor</span>
              </div>
              <div className="ds-office">
                <strong>India: JNPT Nhava Sheva</strong>
                <span>CEPA Origin Certificate Registry, Pharma GDP Cold-Chain</span>
              </div>
              <div className="ds-office">
                <strong>EU: Frankfurt &amp; Rotterdam</strong>
                <span>ICS2 Bonded Release, Active Thermal Chain Signoff</span>
              </div>
            </div>
          </div>

          <div className="ds-footer-bottom">
            <nav className="ds-footer-nav" aria-label="Footer navigation">
              <a href="/" onClick={(e) => handleNavClick(e, '/')}>
                Overview
              </a>
              {PRIMARY_NAV_ITEMS.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={currentRoute === item.path ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.path, null)}
                >
                  {item.path === '/twin' ? 'Live Twin (Coming Soon)' : item.label}
                </a>
              ))}
              <a
                href="/contact"
                aria-current={currentRoute === '/contact' ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, '/contact', null)}
              >
                Contact Us
              </a>
            </nav>
            <div className="ds-footer-copy">
              <span>ParetoLane · Neuro-Symbolic Corridor Engine</span>
              <span>Formal Z3 Verification &amp; HiGHS MILP · Coming Soon</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
