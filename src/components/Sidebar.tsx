import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Sword, Skull, User, Map, Settings, Download } from 'lucide-react';
import { exportPlanToMarkdown } from '../utils/exportMarkdown';
import { downloadProject, importProjectFromFile, ProjectFile } from '../utils/projectIO';
import { useRef } from 'react';
import { usePlanStore } from '../store/usePlanStore';

const iconMap: Record<string, React.ReactNode> = {
  weapons: <Sword className="w-5 h-5" />,
  enemies: <Skull className="w-5 h-5" />,
  player: <User className="w-5 h-5" />,
  roadmap: <Map className="w-5 h-5" />
};

export const Sidebar = () => {
  const plan = usePlanStore((state) => state.plan);
  const loadProject = usePlanStore((s) => s.loadProject);
  const exportProject = usePlanStore((s) => s.exportProject);
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="w-64 h-screen bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white tracking-tight">GamePlan</h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Project Planner</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          <li>
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium text-sm">Overview</span>
            </NavLink>
          </li>
          
          <div className="pt-4 pb-2 px-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Components</p>
          </div>
          
          {plan.sections.map((section) => (
            <li key={section.id}>
              <NavLink 
                to={`/section/${section.id}`} 
                className={({ isActive }) => 
                  `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                {iconMap[section.id] || <Settings className="w-5 h-5" />}
                <span className="font-medium text-sm truncate">{section.title}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="space-y-2">
          <button 
            onClick={() => exportPlanToMarkdown()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Export to Markdown
          </button>

          <button
            onClick={() => {
              const project = exportProject();
              const file: ProjectFile = { metadata: { name: project.plan.title, exportedAt: project.metadata.exportedAt }, plan: project.plan, images: project.images };
              downloadProject(file, `${project.plan.title || 'project'}.tdd.json`);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
          >
            Export Project
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files && e.target.files[0];
              if (!f) return;
              try {
                const imported = await importProjectFromFile(f);
                if (imported.plan) {
                  loadProject({ plan: imported.plan, images: imported.images || {} });
                }
              } catch (err) {
                // eslint-disable-next-line no-console
                console.error('Failed to import project', err);
                alert('Failed to import project file. See console for details.');
              } finally {
                if (fileRef.current) fileRef.current.value = '';
              }
            }}
          />

          <button
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
          >
            Import Project
          </button>
        </div>
        <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-slate-800/50 text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-xs font-medium">Workspace Active</span>
        </div>
      </div>
    </div>
  );
};
