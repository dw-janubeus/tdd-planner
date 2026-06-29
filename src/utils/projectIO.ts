export type ProjectFile = {
  metadata?: {
    name?: string;
    version?: string;
    exportedAt?: string;
  };
  plan: any;
  images?: Record<string, string>;
};

export function exportProjectToBlob(project: ProjectFile): Blob {
  const text = JSON.stringify(project, null, 2);
  return new Blob([text], { type: 'application/json' });
}

export function downloadProject(project: ProjectFile, filename = 'project.tdd.json') {
  const blob = exportProjectToBlob(project);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function importProjectFromFile(file: File): Promise<ProjectFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = JSON.parse(text);
        // Basic validation
        if (!parsed || typeof parsed !== 'object' || !parsed.plan) {
          reject(new Error('Invalid project file'));
          return;
        }
        resolve(parsed as ProjectFile);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
}
