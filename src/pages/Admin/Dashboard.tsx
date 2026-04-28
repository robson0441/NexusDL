import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Download as DownloadIcon, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  XCircle,
  FolderOpen
} from 'lucide-react';
import { collections, db } from '../../lib/firebase';
import { getDocs, deleteDoc, doc, updateDoc, addDoc, serverTimestamp, setDoc, onSnapshot } from 'firebase/firestore';
import { Download, Category } from '../../types';
import { useAuthState } from '../../hooks/useAuthState';
import { useNavigate } from 'react-router-dom';

// Helper Components defined first to avoid hoisting issues or late initialization
function StatCard({ icon, label, value, color, id }: any) {
  const colors: any = {
    cyan: 'from-cyan-500/20 to-cyan-500/5 text-cyan-500 border-cyan-500/20',
    green: 'from-green-500/20 to-green-500/5 text-green-500 border-green-500/20',
    blue: 'from-blue-500/20 to-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'from-purple-500/20 to-purple-500/5 text-purple-500 border-purple-500/20',
  };
  return (
    <div id={id} className={`glass rounded-3xl p-6 border bg-gradient-to-br ${colors[color]}`}>
      <div className="flex items-center gap-3 mb-4 opacity-70">
        {React.isValidElement(icon) && React.cloneElement(icon as any, { size: 18 })}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-3xl font-black tracking-tighter">{value}</div>
    </div>
  );
}

function Input({ label, multiline, id, ...props }: any) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-bold uppercase text-white/40">{label}</label>
      {multiline ? (
        <textarea 
          id={id}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange-500 transition-colors min-h-[100px]" 
          {...props} 
        />
      ) : (
        <input 
          id={id}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange-500 transition-colors" 
          {...props} 
        />
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { user, isAdmin, loading: authLoading } = useAuthState();
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'downloads' | 'categories'>('downloads');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubscribeDownloads: () => void;
    let unsubscribeCategories: () => void;

    if (!authLoading && (isAdmin || user?.email === 'robsonbatista3@gmail.com')) {
      unsubscribeDownloads = onSnapshot(collections.downloads, (snapshot) => {
        setDownloads(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Download)));
        setLoading(false);
      }, (err) => {
        console.error("Erro ao ouvir downloads:", err);
        setLoading(false);
      });

      unsubscribeCategories = onSnapshot(collections.categories, (snapshot) => {
        setCategories(snapshot.docs.map(c => ({ ...c.data(), id: c.id } as Category)));
      }, (err) => {
        console.error("Erro ao ouvir categorias:", err);
      });
    } else if (!authLoading) {
      setLoading(false);
    }

    return () => {
      if (unsubscribeDownloads) unsubscribeDownloads();
      if (unsubscribeCategories) unsubscribeCategories();
    };
  }, [authLoading, isAdmin, user]);

  const totalClicks = downloads.reduce((acc, curr) => acc + (Number(curr.clickCount) || 0), 0);
  const totalDownloads = downloads.reduce((acc, curr) => acc + (Number(curr.downloadCount) || 0), 0);

  const handleDelete = async (id: string, type: 'downloads' | 'categories') => {
    if (!window.confirm('Tem certeza? Isso é irreversível.')) return;
    try {
      await deleteDoc(doc(db, type, id));
      // onSnapshot handles state update
    } catch (err) {
      console.error("Erro ao deletar:", err);
      alert("Erro ao deletar item.");
    }
  };

  const toggleStatus = async (download: Download) => {
    const newStatus = download.status === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, 'downloads', download.id), { status: newStatus });
      // onSnapshot handles state update
    } catch (err) {
      console.error("Erro ao mudar status:", err);
    }
  };

  const handleAdminBootstrap = async () => {
    if (!user) return;
    try {
      setSubmitting(true);
      await setDoc(doc(db, 'admins', user.uid), { 
        email: user.email, 
        role: 'admin',
        createdAt: serverTimestamp()
      });
      window.location.reload();
    } catch (err) {
      console.error("Erro ao ativar admin:", err);
      alert("Falha ao ativar perfil administrador.");
      setSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    
    setSubmitting(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      if (activeTab === 'downloads') {
        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const downloadUrl = formData.get('downloadUrl') as string;
        const imageUrl = (formData.get('imageUrl') as string) || 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=1000';
        const categoryId = formData.get('categoryId') as string;

        if (!title || !downloadUrl || !categoryId) {
          throw new Error("Campos obrigatórios faltando.");
        }

        const newDownload = {
          title,
          description: description || "",
          downloadUrl,
          imageUrl,
          categoryId,
          status: 'active',
          clickCount: 0,
          downloadCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        
        await addDoc(collections.downloads, newDownload);
      } else {
        const name = formData.get('name') as string;
        if (!name) throw new Error("Nome da categoria é obrigatório.");

        const slug = name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

        const newCategory = {
          name,
          slug,
          createdAt: serverTimestamp(),
        };
        await addDoc(collections.categories, newCategory);
      }
      
      form.reset();
      setShowAddModal(false);
      // Removed manual reload as onSnapshot handles updates
      
    } catch (err: any) {
      console.error("Erro ao salvar:", err);
      alert(err.message || "Erro inesperado ao salvar.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) return (
    <div id="admin-loading" className="pt-32 text-center text-white/40 flex flex-col items-center gap-4 min-h-screen">
      <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      <span>Sincronizando painel...</span>
    </div>
  );

  if (!isAdmin && user?.email === 'robsonbatista3@gmail.com') {
    return (
      <div id="admin-bootstrap" className="pt-32 px-6 flex flex-col items-center min-h-[60vh] justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-[40px] text-center max-w-md"
        >
          <div className="w-20 h-20 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-orange-500/20">
            <CheckCircle size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-black mb-4 tracking-tighter">CONFIGURAR ADMIN</h1>
          <p className="text-white/50 mb-10 leading-relaxed">
            Identificamos que você é o proprietário. Clique no botão abaixo para ativar suas permissões administrativas no banco de dados.
          </p>
          <button 
            id="btn-activate-admin"
            disabled={submitting}
            onClick={handleAdminBootstrap}
            className="w-full px-8 py-5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-cyan-600/20 active:scale-95"
          >
            {submitting ? 'PROCESSANDO...' : 'ATIVAR ACESSO AGORA'}
          </button>
        </motion.div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div id="admin-denied" className="pt-32 text-center text-red-500 font-bold px-6">
        <XCircle className="mx-auto mb-4" size={48} />
        Acesso Negado. Você não tem permissões administrativas.
      </div>
    );
  }

  return (
    <div id="admin-dashboard-page" className="pt-24 pb-20 max-w-7xl mx-auto px-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">PAINEL ADMIN</h1>
          <p className="text-white/40">Gerencie todos os downloads, categorias e estatísticas do NexusDL.</p>
        </div>
        <button 
          id="btn-add-new"
          onClick={() => setShowAddModal(true)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all"
        >
          <Plus size={20} />
          {activeTab === 'downloads' ? 'Novo Download' : 'Nova Categoria'}
        </button>
      </header>

      {/* Stats Grid */}
      <div id="admin-stats-grid" className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard id="stat-clicks" icon={<DownloadIcon />} label="Total Cliques" value={totalClicks} color="cyan" />
        <StatCard id="stat-downloads" icon={<TrendingUp />} label="Downloads Reais" value={totalDownloads} color="green" />
        <StatCard id="stat-files" icon={<FolderOpen />} label="Arquivos Ativos" value={downloads.length} color="blue" />
        <StatCard id="stat-categories" icon={<Users />} label="Categorias" value={categories.length} color="purple" />
      </div>

      {/* Tabs */}
      <div id="admin-tabs" className="flex gap-4 mb-8 border-b border-white/5 pb-0.5">
        <button 
          id="tab-downloads"
          onClick={() => setActiveTab('downloads')}
          className={`pb-4 px-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === 'downloads' ? 'text-cyan-500 border-b-2 border-cyan-500' : 'text-white/30 hover:text-white'}`}
        >
          Downloads
        </button>
        <button 
          id="tab-categories"
          onClick={() => setActiveTab('categories')}
          className={`pb-4 px-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === 'categories' ? 'text-cyan-500 border-b-2 border-cyan-500' : 'text-white/30 hover:text-white'}`}
        >
          Categorias
        </button>
      </div>

      {/* Table Container */}
      <div id="admin-table-container" className="glass rounded-[32px] overflow-hidden">
        {activeTab === 'downloads' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-white/30">
                  <th className="px-6 py-4">Arquivo</th>
                  <th className="px-6 py-4">Categoria</th>
                  <th className="px-6 py-4 text-center">Cliques</th>
                  <th className="px-6 py-4 text-center">Downloads</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {downloads.map(d => (
                  <tr key={`dl-${d.id}`} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-white/5 overflow-hidden border border-white/10">
                          <img src={d.imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="max-w-[200px]">
                          <div className="font-bold text-sm truncate">{d.title}</div>
                          <div className="text-[10px] text-white/30 truncate">{d.downloadUrl}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-white/60">
                      {categories.find(c => c.id === d.categoryId)?.name || 'Sem Categoria'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-xs font-mono">{d.clickCount || 0}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-xs font-mono">{d.downloadCount || 0}</div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => toggleStatus(d)}
                        className={`flex items-center gap-2 text-[10px] font-bold uppercase px-3 py-1 rounded-full transition-all ${d.status === 'active' ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'}`}
                      >
                        {d.status === 'active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {d.status}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all">
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(d.id, 'downloads')}
                          className="p-2 hover:bg-red-500/10 rounded-lg text-red-500/60 hover:text-red-500 transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {downloads.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/20 italic">Sem downloads cadastrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-white/30">
                  <th className="px-6 py-4">Nome</th>
                  <th className="px-6 py-4">Slug (URL)</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {categories.map(c => (
                  <tr key={`cat-${c.id}`} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-bold">{c.name}</td>
                    <td className="px-6 py-4 text-sm text-white/40 font-mono">{c.slug}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(c.id, 'categories')}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-red-500/60 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-white/20 italic">Sem categorias cadastradas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal with AnimatePresence */}
      <AnimatePresence>
        {showAddModal && (
          <div id="add-modal-overlay" className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="glass max-w-xl w-full rounded-[40px] p-10 border border-white/20"
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black">{activeTab === 'downloads' ? 'ADICIONAR DOWNLOAD' : 'ADICIONAR CATEGORIA'}</h2>
                <button 
                  id="btn-close-modal"
                  onClick={() => setShowAddModal(false)} 
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <XCircle size={24} />
                </button>
              </div>
              
              <form onSubmit={handleCreateSubmit} className="flex flex-col gap-6">
                {activeTab === 'downloads' ? (
                  <>
                    <Input id="input-title" label="Título" name="title" required placeholder="Ex: Netflix MOD APK" />
                    <Input id="input-desc" label="Descrição" name="description" multiline placeholder="Conte mais sobre o arquivo..." />
                    <Input id="input-url" label="Link de Download (Real)" name="downloadUrl" required placeholder="https://..." />
                    <Input id="input-image" label="URL da Imagem/Capa" name="imageUrl" placeholder="https://..." />
                    <div className="flex flex-col gap-2">
                      <label htmlFor="select-category" className="text-xs font-bold uppercase text-white/40">Categoria</label>
                      <select 
                        id="select-category"
                        name="categoryId" 
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange-500 transition-colors" 
                        required
                      >
                        <option value="" className="bg-black">Selecione uma categoria</option>
                        {categories.map(c => <option key={`opt-${c.id}`} value={c.id} className="bg-black">{c.name}</option>)}
                      </select>
                    </div>
                  </>
                ) : (
                  <Input id="input-cat-name" label="Nome da Categoria" name="name" required placeholder="Ex: Aplicativos" />
                )}
                
                <button 
                  id="btn-save-submit"
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-lg mt-4 transition-all shadow-xl shadow-cyan-600/20 active:scale-95"
                >
                  {submitting ? 'SALVANDO...' : 'SALVAR'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

