import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { Shield, CheckCircle, XCircle, Clock, ChefHat, Loader, Eye, Flame, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [approvedRecipes, setApprovedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [actionLoading, setActionLoading] = useState(null);
  const [expandedRecipe, setExpandedRecipe] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate('/login');
      return;
    }
    fetchRecipes();
  }, [isAuthenticated, isAdmin]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const [pendingRes, approvedRes] = await Promise.all([
        api.get('/admin/recipes/pending'),
        api.get('/admin/recipes/approved')
      ]);
      setPendingRecipes(pendingRes.data || []);
      setApprovedRecipes(approvedRes.data || []);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      setActionLoading(id);
      await api.post(`/admin/recipes/${id}/approve`);
      // Move from pending to approved
      const approved = pendingRecipes.find(r => r.id === id);
      setPendingRecipes(prev => prev.filter(r => r.id !== id));
      if (approved) {
        approved.approved = true;
        setApprovedRecipes(prev => [approved, ...prev]);
      }
    } catch (err) {
      console.error('Failed to approve recipe:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    try {
      setActionLoading(id);
      await api.delete(`/admin/recipes/${id}/reject`);
      setPendingRecipes(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Failed to reject recipe:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const getImageForRecipe = (recipe) => {
    if (recipe.image) return recipe.image;
    const title = (recipe.title || '').toLowerCase().replace(/\s+/g, '+');
    return `https://source.unsplash.com/400x300/?${encodeURIComponent(title)},food`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-red-500 mx-auto animate-spin mb-4" />
          <p className="text-gray-600 text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const recipes = activeTab === 'pending' ? pendingRecipes : approvedRecipes;

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-[2.5rem] p-8 md:p-12 mb-10 relative overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 text-red-100 opacity-30 rotate-12">
          <Shield size={200} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-100 rounded-2xl text-red-600">
              <Shield size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl">
            Review and manage recipe submissions. Approve quality recipes for the public feed or reject unsuitable ones.
          </p>

          {/* Stats */}
          <div className="flex gap-6 mt-8">
            <div className="bg-yellow-50 border border-yellow-200 px-6 py-3 rounded-2xl flex items-center gap-3">
              <Clock size={22} className="text-yellow-600" />
              <div>
                <p className="text-2xl font-black text-yellow-700">{pendingRecipes.length}</p>
                <p className="text-sm text-yellow-600 font-medium">Pending</p>
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 px-6 py-3 rounded-2xl flex items-center gap-3">
              <CheckCircle size={22} className="text-green-600" />
              <div>
                <p className="text-2xl font-black text-green-700">{approvedRecipes.length}</p>
                <p className="text-sm text-green-600 font-medium">Approved</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-8 py-3 rounded-full font-bold text-lg transition-all flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-yellow-500 text-white shadow-lg'
              : 'bg-white/60 text-gray-600 hover:bg-white hover:shadow'
          }`}
        >
          <Clock size={20} /> Pending ({pendingRecipes.length})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-8 py-3 rounded-full font-bold text-lg transition-all flex items-center gap-2 ${
            activeTab === 'approved'
              ? 'bg-green-500 text-white shadow-lg'
              : 'bg-white/60 text-gray-600 hover:bg-white hover:shadow'
          }`}
        >
          <CheckCircle size={20} /> Approved ({approvedRecipes.length})
        </button>
      </div>

      {/* Recipe Cards */}
      {recipes.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white/50 backdrop-blur rounded-[2.5rem] border border-dashed border-gray-200"
        >
          <ChefHat size={64} className="mx-auto text-gray-300 mb-6" />
          <h3 className="text-2xl font-bold text-gray-700">
            {activeTab === 'pending' ? 'No pending recipes' : 'No approved recipes yet'}
          </h3>
          <p className="text-gray-500 mt-2 text-lg">
            {activeTab === 'pending' ? 'All caught up! No recipes waiting for review.' : 'Approve some pending recipes to see them here.'}
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {recipes.map((recipe, index) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-3xl overflow-hidden border border-white/60 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image */}
                  <div className="md:w-64 h-48 md:h-auto flex-shrink-0">
                    <img
                      src={getImageForRecipe(recipe)}
                      alt={recipe.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'; }}
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{recipe.title}</h3>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          {recipe.type && (
                            <span className="bg-gray-900/70 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                              {recipe.type}
                            </span>
                          )}
                          {recipe.cuisine && (
                            <span className="bg-brand-50 text-brand-600 px-3 py-1 rounded-full text-xs font-bold">
                              {recipe.cuisine}
                            </span>
                          )}
                          {recipe.submittedBy && (
                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                              <Users size={12} /> {recipe.submittedBy}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                        recipe.approved
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {recipe.approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                      <span className="flex items-center gap-1"><Clock size={14} /> {recipe.cookingTime || 0} min</span>
                      <span className="flex items-center gap-1"><Flame size={14} /> {recipe.calories || 0} kcal</span>
                      <span>{recipe.ingredients?.length || 0} ingredients</span>
                      <span>{recipe.directions?.length || 0} steps</span>
                    </div>

                    {/* Expand/Collapse details */}
                    <button
                      onClick={() => setExpandedRecipe(expandedRecipe === recipe.id ? null : recipe.id)}
                      className="text-brand-600 font-medium text-sm hover:underline flex items-center gap-1 mb-4"
                    >
                      <Eye size={14} /> {expandedRecipe === recipe.id ? 'Hide Details' : 'View Details'}
                    </button>

                    <AnimatePresence>
                      {expandedRecipe === recipe.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          {recipe.ingredients && recipe.ingredients.length > 0 && (
                            <div className="mb-3">
                              <h4 className="font-bold text-gray-800 text-sm mb-2">Ingredients:</h4>
                              <div className="flex flex-wrap gap-2">
                                {recipe.ingredients.map((ing, i) => (
                                  <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-700">
                                    {ing.name} ({ing.quantity} {ing.unit})
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {recipe.directions && recipe.directions.length > 0 && (
                            <div>
                              <h4 className="font-bold text-gray-800 text-sm mb-2">Steps:</h4>
                              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                                {recipe.directions.map((step, i) => (
                                  <li key={i}>{step}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Action Buttons (only for pending) */}
                    {activeTab === 'pending' && (
                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => handleApprove(recipe.id)}
                          disabled={actionLoading === recipe.id}
                          className="flex items-center gap-2 px-6 py-2.5 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-all shadow-sm hover:shadow disabled:opacity-50"
                        >
                          {actionLoading === recipe.id ? <Loader size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(recipe.id)}
                          disabled={actionLoading === recipe.id}
                          className="flex items-center gap-2 px-6 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-sm hover:shadow disabled:opacity-50"
                        >
                          {actionLoading === recipe.id ? <Loader size={16} className="animate-spin" /> : <XCircle size={16} />}
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
