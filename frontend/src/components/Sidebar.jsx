
const menuItems = [
  'Dashboard',
  'Cloud Costs',
  'Unit Economics',
  'Cost Allocation',
  'Anomalies',
  'Cost Optimization',
  'Cloud Cost Forecasting',
  'Analytics Reports',
  'Data Management',
  'FOCUS Explorer',
  'Data Quality',
]

const menuIcons = {
  Dashboard: '\u25A6 ',
  'Cloud Costs': '\u2601 ',
  'Unit Economics': '\u{1F4CA} ',
  'Cost Allocation': '\u21C4 ',
  'Analytics Reports': '\u{1F4E5} ',
  'Data Quality': '\u{1F6E1}\uFE0F ',
  Anomalies: '\u26A0 ',
  'Cost Optimization': '\u{1F4A1} ',
  'Data Management': '\u2699 ',
}

function Sidebar({
  activePage,
  setActivePage,
  mobileMenuOpen,
  setMobileMenuOpen,
}) {
  return (
    <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
      <h2>
        FinOps<span>Flow</span>
      </h2>

      <p className="menu-title">WORKSPACE</p>

      <nav>
        {menuItems.map((item) => (
          <button
            key={item}
            className={
              activePage === item
                ? 'nav-item active'
                : 'nav-item'
            }
            onClick={() => {
              setActivePage(item)
              setMobileMenuOpen(false)
            }}
          >
            {menuIcons[item] || ''}
            {item}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        Cloud Cost Intelligence
      </div>
    </aside>
  )
}

export default Sidebar
