import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FilePlus, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import NewInvoice from './pages/NewInvoice';
import EditInvoice from './pages/EditInvoice';
import InvoiceSplitView from './components/proforma/InvoiceSplitView';

const Sidebar = () => {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const navLink = (to, Icon, label) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        title={collapsed ? label : ''}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          active ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-700/50'
        }`}
      >
        <Icon size={18} className="shrink-0" />
        {!collapsed && <span>{label}</span>}
      </Link>
    );
  };

  return (
    <aside className={`print:hidden flex flex-col bg-blue-900 text-white shrink-0 transition-all duration-200 h-screen sticky top-0 ${
      collapsed ? 'w-14' : 'w-52'
    }`}>
      <div className={`flex items-center px-3 py-4 border-b border-blue-800 ${
        collapsed ? 'flex-col gap-2 justify-center' : 'justify-between'
      }`}>
        {!collapsed && (
          <div>
            <div className="text-base font-bold leading-tight">MKS Alliance</div>
            <div className="text-blue-300 text-xs font-normal">Invoices</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-blue-300 hover:text-white p-1 rounded transition-colors"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <nav className="flex flex-col gap-1 p-2 flex-1">
        {navLink('/', LayoutDashboard, 'Dashboard')}
        {navLink('/new', FilePlus, 'New Invoice')}
        {navLink('/proforma', FileText, 'New Quotation')}
      </nav>
    </aside>
  );
};

const App = () => (
  <BrowserRouter>
    <div className="h-screen bg-gray-100 flex overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewInvoice />} />
          <Route path="/edit/:id" element={<EditInvoice />} />
          <Route path="/proforma" element={<InvoiceSplitView />} />
          <Route path="/proforma/:id" element={<InvoiceSplitView />} />
        </Routes>
      </main>
    </div>
  </BrowserRouter>
);

export default App;
