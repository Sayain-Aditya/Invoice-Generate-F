import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Receipt, IndianRupee, Hash, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

const PAGE_SIZE = 10;

const Pagination = ({ page, total, onChange }) => {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
      <span className="text-xs text-gray-500">
        Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
              p === page ? 'bg-blue-900 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === pages}
          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
import { getInvoices, deleteInvoice, saveInvoice, restoreInvoice, permanentDeleteInvoice } from '../api/invoiceApi';
import { getProformas, deleteProforma, getProforma, restoreProforma, permanentDeleteProforma } from '../api/proformaInvoiceApi';
import { ProformaPreviewContent } from '../components/proforma/InvoiceSplitView';
import { AlertModal, ConfirmModal } from '../components/shared/Modal';

const statusColor = (s) => ({
  draft: 'bg-yellow-100 text-yellow-800',
  sent: 'bg-blue-100 text-blue-800',
  paid: 'bg-green-100 text-green-800',
}[s] ?? 'bg-gray-100 text-gray-700');

const inr2 = (n) => (isNaN(n) ? 0 : n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ProformaViewModal = ({ id, onClose }) => {
  const [raw, setRaw] = useState(null);

  useEffect(() => {
    getProforma(id).then(setRaw).catch(console.error);
  }, [id]);

  const calc = useMemo(() => {
    if (!raw?.totals) return { rows: [], igst: 0, cgst: 0, sgst: 0, tcs: 0, total: 0, rounded: 0 };
    return raw.totals;
  }, [raw]);

  if (!raw) return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8 text-gray-500 text-sm">Loading…</div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto z-10">
        <div className="flex justify-between items-center px-5 py-3 border-b border-gray-200 sticky top-0 bg-white z-10">
          <span className="font-bold text-gray-800">Preview — {raw.refNo || 'Quotation'}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-4">
          <ProformaPreviewContent
            data={raw}
            calc={calc}
            amountInWords={raw.amountInWords}
            logo={raw.logo}
          />
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [tab, setTab] = useState('proforma');
  const [invoices, setInvoices] = useState([]);
  const [proformas, setProformas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewId, setViewId] = useState(null);
  const [trash, setTrash] = useState(false);
  const [alertModal, setAlertModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [proPage, setProPage] = useState(1);
  const [invPage, setInvPage] = useState(1);

  const showAlert = (message, type = 'error') => setAlertModal({ message, type });
  const showConfirm = (message, onConfirm) => setConfirmModal({ message, onConfirm });

  const handleTabChange = (t) => { setTab(t); setProPage(1); setInvPage(1); };
  const handleTrashToggle = () => { setTrash(v => !v); setProPage(1); setInvPage(1); };

  useEffect(() => { refresh(); }, [trash]);

  const refresh = async () => {
    setLoading(true);
    try {
      const [inv, pro] = await Promise.all([getInvoices(trash), getProformas(trash)]);
      setInvoices(inv);
      setProformas(pro);
    } catch (e) { showAlert(e.message); }
    finally { setLoading(false); }
  };

  const handleDelete = (id) => {
    showConfirm('Move this invoice to trash?', async () => {
      setConfirmModal(null);
      await deleteInvoice(id);
      refresh();
    });
  };

  const handleDeleteProforma = (id) => {
    showConfirm('Move this quotation to trash?', async () => {
      setConfirmModal(null);
      await deleteProforma(id);
      refresh();
    });
  };

  const handleRestore = (id) => async () => { await restoreInvoice(id); refresh(); };
  const handleRestoreProforma = (id) => async () => { await restoreProforma(id); refresh(); };

  const handlePermanentDelete = (id) => {
    showConfirm('Permanently delete this invoice? This cannot be undone.', async () => {
      setConfirmModal(null);
      await permanentDeleteInvoice(id);
      refresh();
    });
  };

  const handlePermanentDeleteProforma = (id) => {
    showConfirm('Permanently delete this quotation? This cannot be undone.', async () => {
      setConfirmModal(null);
      await permanentDeleteProforma(id);
      refresh();
    });
  };

  const handleDuplicate = async (invoice) => {
    const dup = { ...invoice, invoiceNumber: `${invoice.invoiceNumber}-COPY`, status: 'draft' };
    delete dup._id; delete dup.createdAt; delete dup.updatedAt;
    await saveInvoice(dup);
    refresh();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {viewId && <ProformaViewModal id={viewId} onClose={() => setViewId(null)} />}
      {alertModal && <AlertModal type={alertModal.type} title="Error" message={alertModal.message} onClose={() => setAlertModal(null)} />}
      {confirmModal && <ConfirmModal type="warning" title="Confirm Delete" message={confirmModal.message} onConfirm={confirmModal.onConfirm} onCancel={() => setConfirmModal(null)} />}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{trash ? 'Trash' : 'Invoices'}</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleTrashToggle}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
              trash ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Trash2 size={15} />{trash ? 'Exit Trash' : 'Trash'}
          </button>
          {!trash && (
            <>
              <Link to="/new" className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-600 transition-colors">
                + New Invoice
              </Link>
              <Link to="/proforma" className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors">
                + New Quotation
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Value Cards */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {tab === 'proforma' ? (
            <>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-lg"><FileText size={18} className="text-blue-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Total Quotations</p>
                  <p className="text-xl font-bold text-gray-800">{proformas.length}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-green-50 p-2 rounded-lg"><IndianRupee size={18} className="text-green-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Total Value</p>
                  <p className="text-xl font-bold text-gray-800">₹{inr2(proformas.reduce((s, p) => s + (Number(p.totals?.rounded) || 0), 0))}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-purple-50 p-2 rounded-lg"><IndianRupee size={18} className="text-purple-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Avg. Value</p>
                  <p className="text-xl font-bold text-gray-800">₹{inr2(proformas.length ? proformas.reduce((s, p) => s + (Number(p.totals?.rounded) || 0), 0) / proformas.length : 0)}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-orange-50 p-2 rounded-lg"><IndianRupee size={18} className="text-orange-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Highest Value</p>
                  <p className="text-xl font-bold text-gray-800">₹{inr2(proformas.length ? Math.max(...proformas.map(p => Number(p.totals?.rounded) || 0)) : 0)}</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-lg"><Receipt size={18} className="text-blue-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Total Invoices</p>
                  <p className="text-xl font-bold text-gray-800">{invoices.length}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-green-50 p-2 rounded-lg"><IndianRupee size={18} className="text-green-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Paid</p>
                  <p className="text-xl font-bold text-gray-800">{invoices.filter(i => i.status === 'paid').length}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-yellow-50 p-2 rounded-lg"><Hash size={18} className="text-yellow-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Draft</p>
                  <p className="text-xl font-bold text-gray-800">{invoices.filter(i => i.status === 'draft').length}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-lg"><Receipt size={18} className="text-blue-700" /></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Sent</p>
                  <p className="text-xl font-bold text-gray-800">{invoices.filter(i => i.status === 'sent').length}</p>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-gray-200">
        {['proforma', 'invoice'].map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-2 text-sm font-semibold capitalize rounded-t-lg transition-colors ${
              tab === t ? 'bg-white border border-b-white border-gray-200 text-blue-900 -mb-px' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'proforma' ? 'Quotations' : 'Invoices'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading…</div>
      ) : tab === 'proforma' ? (
        proformas.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm mb-4">No quotations yet.</p>
            <Link to="/proforma" className="bg-blue-900 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-800">
              Create your first quotation
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Ref No</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Client</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Date</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Total</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {proformas.slice((proPage - 1) * PAGE_SIZE, proPage * PAGE_SIZE).map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{p.refNo || '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{p.to?.name || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{p.date || '—'}</td>
                    <td className="px-4 py-3 text-right text-gray-800">
                      {p.totals?.rounded != null ? `₹${Number(p.totals.rounded).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-3">
                        {trash ? (
                          <>
                            <button onClick={handleRestoreProforma(p._id)} className="text-green-700 hover:underline font-medium">Restore</button>
                            <button onClick={() => handlePermanentDeleteProforma(p._id)} className="text-red-500 hover:text-red-700 font-medium">Delete Forever</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => setViewId(p._id)} className="text-green-700 hover:underline font-medium">View</button>
                            <Link to={`/proforma/${p._id}`} className="text-blue-700 hover:underline font-medium">Edit</Link>
                            <button onClick={() => handleDeleteProforma(p._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={proPage} total={proformas.length} onChange={setProPage} />
          </div>
        )
      ) : (
        invoices.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm mb-4">No invoices yet.</p>
            <Link to="/new" className="bg-blue-900 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-800">
              Create your first invoice
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Invoice #</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.slice((invPage - 1) * PAGE_SIZE, invPage * PAGE_SIZE).map((inv) => (
                  <tr key={inv._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">#{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-gray-700">{inv.customerName}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{inv.date?.slice(0, 10)}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusColor(inv.status)}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-3">
                        {trash ? (
                          <>
                            <button onClick={handleRestore(inv._id)} className="text-green-700 hover:underline font-medium">Restore</button>
                            <button onClick={() => handlePermanentDelete(inv._id)} className="text-red-500 hover:text-red-700 font-medium">Delete Forever</button>
                          </>
                        ) : (
                          <>
                            <Link to={`/edit/${inv._id}`} className="text-blue-700 hover:underline font-medium">Edit</Link>
                            <button onClick={() => handleDuplicate(inv)} className="text-gray-500 hover:text-gray-800 font-medium hidden sm:inline">Duplicate</button>
                            <button onClick={() => handleDelete(inv._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={invPage} total={invoices.length} onChange={setInvPage} />
          </div>
        )
      )}
    </div>
  );
};

export default Dashboard;
