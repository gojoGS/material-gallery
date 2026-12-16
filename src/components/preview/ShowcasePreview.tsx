import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronRight,
  Home,
  MoreHorizontal,
  Music2,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { M3Badge, M3Button } from './m3';

function BudgetRing({ value }: { value: number }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="show-ring">
      <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden>
        <circle cx="40" cy="40" r={radius} className="show-ring__track" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          className="show-ring__value"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
        />
      </svg>
      <span>{value}%</span>
    </div>
  );
}

const BAR_HEIGHTS = [38, 56, 44, 72, 50, 86, 62];

const TRANSACTIONS = [
  {
    name: 'Salary — Northwind',
    meta: 'Income · Today, 8:02 AM',
    amount: '+$5,200.00',
    positive: true,
    icon: <Wallet size={18} />,
    tone: 'primary',
    tokens: 'primary-container on-primary-container',
  },
  {
    name: 'Whole Foods Market',
    meta: 'Groceries · Yesterday',
    amount: '-$86.20',
    positive: false,
    icon: <ShoppingBag size={18} />,
    tone: 'secondary',
    tokens: 'secondary-container on-secondary-container',
  },
  {
    name: 'Spotify Premium',
    meta: 'Subscription · 12 Dec',
    amount: '-$9.99',
    positive: false,
    icon: <Music2 size={18} />,
    tone: 'tertiary',
    tokens: 'tertiary-container on-tertiary-container',
  },
];

interface ShowcasePreviewProps {
  onNotify?: (message: string) => void;
}

export function ShowcasePreview({ onNotify }: ShowcasePreviewProps) {
  const [activeNav, setActiveNav] = useState('Overview');
  const [budgetView, setBudgetView] = useState<'Week' | 'Month'>('Month');

  return (
    <div className="show">
      <header
        className="show-topbar"
        data-tokens="surface on-surface on-surface-variant outline-variant"
      >
        <div className="show-brand">
          <span className="show-brand-mark" data-tokens="primary on-primary">
            <Sparkles size={16} aria-hidden />
          </span>
          <span className="show-brand-name" data-tokens="on-surface">
            Lumen
          </span>
          <span className="show-plan" data-tokens="secondary on-secondary">
            Pro
          </span>
        </div>
        <nav className="show-nav" aria-label="Demo navigation">
          {['Overview', 'Activity', 'Cards', 'Insights'].map((item) => (
            <button
              key={item}
              type="button"
              className={item === activeNav ? 'is-active' : undefined}
              onClick={() => setActiveNav(item)}
              data-tokens={
                item === activeNav
                  ? 'primary-container on-primary-container'
                  : 'on-surface-variant'
              }
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="show-topbar-actions">
          <button
            type="button"
            className="show-iconbtn"
            aria-label="Search"
            data-tokens="on-surface-variant"
          >
            <Search size={19} aria-hidden />
          </button>
          <button
            type="button"
            className="show-iconbtn show-iconbtn--badge"
            aria-label="Notifications, 3 unread"
            data-tokens="on-surface-variant"
          >
            <Bell size={19} aria-hidden />
            <M3Badge count={3} />
          </button>
          <span
            className="show-avatar"
            data-tokens="tertiary-container on-tertiary-container"
          >
            AM
          </span>
        </div>
      </header>

      <div className="show-body">
        <div className="show-heading">
          <div>
            <p className="show-date" data-tokens="on-surface-variant">
              Tuesday, 15 December
            </p>
            <h1 className="show-title" data-tokens="on-surface">
              Good morning, Maya.
            </h1>
            <p className="show-subtitle" data-tokens="on-surface-variant">
              Here’s how your money is moving this month.
            </p>
          </div>
          <div className="show-heading-actions">
            <M3Button
              variant="outlined"
              icon={<Plus size={18} aria-hidden />}
              data-tokens="primary outline"
              onClick={() => onNotify?.('Add money is a demo action')}
            >
              Add money
            </M3Button>
            <M3Button
              variant="filled"
              icon={<ArrowUpRight size={18} aria-hidden />}
              data-tokens="primary on-primary"
              onClick={() => onNotify?.('Transfer flow is a demo action')}
            >
              Send
            </M3Button>
          </div>
        </div>

        <div className="show-grid">
          <section
            className="show-balance"
            data-tokens="primary-container on-primary-container"
            aria-label="Total balance"
          >
            <div className="show-card-head">
              <span className="show-card-label" data-tokens="on-primary-container">
                Total balance
              </span>
              <button
                type="button"
                className="show-ghost-icon"
                aria-label="Balance options"
                data-tokens="on-primary-container"
              >
                <MoreHorizontal size={19} aria-hidden />
              </button>
            </div>
            <div className="show-amount" data-tokens="on-primary-container">
              $24,860<span>.40</span>
            </div>
            <div className="show-balance-meta">
              <span
                className="show-trend"
                data-tokens="tertiary-container on-tertiary-container"
              >
                <TrendingUp size={13} aria-hidden /> +2.4%
              </span>
              <span data-tokens="on-primary-container">vs. last month</span>
            </div>
            <div className="show-balance-art" aria-hidden>
              <span />
              <span />
              <span />
            </div>
            <div className="show-balance-foot">
              <div>
                <small data-tokens="on-primary-container">Income</small>
                <b data-tokens="on-primary-container">$8,240.00</b>
              </div>
              <div>
                <small data-tokens="on-primary-container">Spending</small>
                <b data-tokens="on-primary-container">$4,120.60</b>
              </div>
            </div>
          </section>

          <section
            className="show-insight"
            data-tokens="tertiary-container on-tertiary-container"
            aria-label="Monthly budget"
          >
            <div className="show-card-head">
              <span className="show-card-label" data-tokens="on-tertiary-container">
                Monthly budget
              </span>
              <div className="show-mini-toggle">
                {(['Week', 'Month'] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    className={budgetView === view ? 'is-active' : undefined}
                    onClick={() => setBudgetView(view)}
                    data-tokens={
                      budgetView === view
                        ? 'tertiary on-tertiary'
                        : 'on-tertiary-container'
                    }
                  >
                    {view}
                  </button>
                ))}
              </div>
            </div>
            <div className="show-insight-main">
              <BudgetRing value={72} />
              <div className="show-insight-copy">
                <b data-tokens="on-tertiary-container">On track</b>
                <p data-tokens="on-tertiary-container">
                  {budgetView === 'Month'
                    ? 'You’ve used $1,440 of your $2,000 budget.'
                    : 'You’ve used $318 of your $460 weekly budget.'}
                  {budgetView === 'Week' && ' 4 days left.'}
                </p>
              </div>
            </div>
            <div className="show-bars" aria-hidden>
              {BAR_HEIGHTS.map((height, index) => (
                <span
                  key={index}
                  style={{ height: `${height}%` }}
                  className={index === BAR_HEIGHTS.length - 2 ? 'is-now' : undefined}
                />
              ))}
            </div>
          </section>

          <div className="show-stats">
            <article
              className="show-stat"
              data-tokens="surface-container-low on-surface outline-variant"
            >
              <span
                className="show-stat-icon tone-primary"
                data-tokens="primary-container on-primary-container"
              >
                <TrendingUp size={19} aria-hidden />
              </span>
              <div>
                <small data-tokens="on-surface-variant">Monthly income</small>
                <b data-tokens="on-surface">$8,240</b>
              </div>
              <span className="show-stat-delta is-up" data-tokens="primary">
                <ArrowUpRight size={14} aria-hidden /> 6.2%
              </span>
            </article>
            <article
              className="show-stat"
              data-tokens="surface-container-low on-surface outline-variant"
            >
              <span
                className="show-stat-icon tone-secondary"
                data-tokens="secondary-container on-secondary-container"
              >
                <ShoppingBag size={19} aria-hidden />
              </span>
              <div>
                <small data-tokens="on-surface-variant">Monthly spending</small>
                <b data-tokens="on-surface">$4,121</b>
              </div>
              <span
                className="show-stat-delta is-down"
                data-tokens="on-surface-variant"
              >
                <ArrowDownRight size={14} aria-hidden /> 1.8%
              </span>
            </article>
            <article
              className="show-stat"
              data-tokens="surface-container-low on-surface outline-variant"
            >
              <span
                className="show-stat-icon tone-tertiary"
                data-tokens="tertiary-container on-tertiary-container"
              >
                <Target size={19} aria-hidden />
              </span>
              <div>
                <small data-tokens="on-surface-variant">Savings rate</small>
                <b data-tokens="on-surface">34%</b>
              </div>
              <span className="show-stat-delta is-up" data-tokens="primary">
                <ArrowUpRight size={14} aria-hidden /> 4.0%
              </span>
            </article>
          </div>

          <section
            className="show-activity"
            data-tokens="surface-container-low on-surface outline-variant"
            aria-label="Recent activity"
          >
            <div className="show-section-head">
              <h2 data-tokens="on-surface">Recent activity</h2>
              <button
                type="button"
                className="show-text-btn"
                data-tokens="primary"
                onClick={() => onNotify?.('All activity is already on screen')}
              >
                See all <ChevronRight size={15} aria-hidden />
              </button>
            </div>
            <ul className="show-tx">
              {TRANSACTIONS.map((tx) => (
                <li key={tx.name} data-tokens="surface-container-low on-surface">
                  <span className={`show-tx-icon tone-${tx.tone}`} data-tokens={tx.tokens}>
                    {tx.icon}
                  </span>
                  <div className="show-tx-copy">
                    <b data-tokens="on-surface">{tx.name}</b>
                    <small data-tokens="on-surface-variant">{tx.meta}</small>
                  </div>
                  <span
                    className={tx.positive ? 'show-tx-amount is-positive' : 'show-tx-amount'}
                    data-tokens={tx.positive ? 'primary' : 'on-surface'}
                  >
                    {tx.amount}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="show-side">
            <section
              className="show-goal"
              data-tokens="secondary-container on-secondary-container"
              aria-label="Savings goal"
            >
              <div className="show-goal-head">
                <div>
                  <small data-tokens="on-secondary-container">Savings goal</small>
                  <b data-tokens="on-secondary-container">Japan trip</b>
                </div>
                <span data-tokens="on-secondary-container">68%</span>
              </div>
              <div className="show-goal-bar" aria-hidden>
                <span style={{ width: '68%' }} />
              </div>
              <small data-tokens="on-secondary-container">
                $3,400 of $5,000 saved
              </small>
            </section>

            <section
              className="show-upcoming"
              data-tokens="surface-container-low on-surface outline-variant"
              aria-label="Upcoming payments"
            >
              <div className="show-section-head show-section-head--tight">
                <h2 data-tokens="on-surface">Upcoming</h2>
                <span className="show-soon" data-tokens="primary">
                  Next 7 days
                </span>
              </div>
              <ul className="show-bills">
                <li data-tokens="surface-container-low on-surface">
                  <span
                    className="show-bill-icon tone-primary"
                    data-tokens="primary-container on-primary-container"
                  >
                    <Home size={16} aria-hidden />
                  </span>
                  <div>
                    <b data-tokens="on-surface">Cloud storage</b>
                    <small data-tokens="on-surface-variant">18 Dec</small>
                  </div>
                  <span data-tokens="on-surface">$2.99</span>
                </li>
                <li data-tokens="surface-container-low on-surface">
                  <span
                    className="show-bill-icon tone-tertiary"
                    data-tokens="tertiary-container on-tertiary-container"
                  >
                    <CalendarDays size={16} aria-hidden />
                  </span>
                  <div>
                    <b data-tokens="on-surface">Domain renewal</b>
                    <small data-tokens="on-surface-variant">22 Dec</small>
                  </div>
                  <span data-tokens="on-surface">$12.00</span>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
