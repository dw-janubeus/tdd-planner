import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { usePlanStore } from '../store/usePlanStore';
import { ThreeScene } from '../components/ThreeScene';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export const SectionPage = () => {
  const { sectionId } = useParams<{ sectionId: string }>();
  const plan = usePlanStore((state) => state.plan);
  const addItem = usePlanStore((state) => state.addItem);
  const removeItem = usePlanStore((state) => state.removeItem);
  const updateSectionContent = usePlanStore((state) => state.updateSectionContent);
  const updateItem = usePlanStore((state) => state.updateItem);

  const section = plan.sections.find((s) => s.id === sectionId);

  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', description: '', type: '' });
  const [editingContent, setEditingContent] = useState(false);
  const [contentDraft, setContentDraft] = useState('');

  if (!section) {
    return <div className="p-12 text-center text-slate-500">Section not found.</div>;
  }

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.title.trim() && newItem.description.trim()) {
      addItem(section.id, { ...newItem, id: crypto.randomUUID() });
      setNewItem({ title: '', description: '', type: '' });
      setIsAdding(false);
    }
  };

  const handleSaveContent = () => {
    updateSectionContent(section.id, contentDraft);
    setEditingContent(false);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <header className="space-y-4 border-b border-slate-200 pb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          {section.title}
        </h1>
        
        {editingContent ? (
          <div className="space-y-3">
            <textarea
              className="w-full rounded-lg border border-slate-300 p-3 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-sm"
              rows={8}
              value={contentDraft}
              onChange={(e) => setContentDraft(e.target.value)}
            />
            <div className="flex gap-2">
              <button 
                onClick={handleSaveContent}
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <Save className="h-4 w-4" /> Save
              </button>
              <button 
                onClick={() => setEditingContent(false)}
                className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="group relative">
            <div className="markdown-body text-xl text-slate-600 leading-relaxed pr-12">
              <MarkdownRenderer content={section.content} />
            </div>
            <button 
              onClick={() => {
                setContentDraft(section.content);
                setEditingContent(true);
              }}
              className="absolute top-0 right-0 p-2 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-indigo-600 rounded-md hover:bg-indigo-50"
              title="Edit Content"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </header>

      {section.has3D && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            Concept Visualization
          </h2>
          <ThreeScene type={section.id as any} />
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Components & Tasks</h2>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isAdding ? 'Cancel' : 'Add Item'}
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAddItem} className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-6 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g., New Weapon Type"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Category / Type</label>
                <input
                  type="text"
                  value={newItem.type}
                  onChange={(e) => setNewItem({ ...newItem, type: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g., Firing Behavior"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Description (Markdown Supported)</label>
              <textarea
                required
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
                rows={5}
                placeholder="Describe the component or task..."
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <Save className="h-4 w-4" /> Save Item
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4">
          {section.items.map((item) => (
            <div key={item.id} className="group relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                    {item.type && (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                        {item.type}
                      </span>
                    )}
                  </div>
                  <div className="markdown-body text-slate-600 text-sm leading-relaxed">
                    <MarkdownRenderer content={item.description} />
                  </div>
                </div>
                <button
                  onClick={() => removeItem(section.id, item.id)}
                  className="p-2 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600 rounded-md hover:bg-red-50"
                  title="Remove Item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {section.items.length === 0 && !isAdding && (
            <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center">
              <p className="text-sm text-slate-500">No items in this section yet.</p>
              <button
                onClick={() => setIsAdding(true)}
                className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Add your first item
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
