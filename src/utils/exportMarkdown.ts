import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { usePlanStore } from '../store/usePlanStore';

export const exportPlanToMarkdown = () => {
  const { plan, images } = usePlanStore.getState();
  const zip = new JSZip();
  const imageFolder = zip.folder("images");

  const processMarkdown = (md: string) => {
    if (!md) return '';
    return md.replace(/!\[(.*?)\]\(image:\/\/(.*?)\)/g, (match, alt, id) => {
      if (images[id]) {
        const base64Data = images[id].split(',')[1];
        imageFolder?.file(`${id}.png`, base64Data, { base64: true });
        return `![${alt}](./images/${id}.png)`;
      }
      return match;
    });
  };

  // 1. Overview
  const overviewMd = `# ${plan.title}\n\n${processMarkdown(plan.overview)}\n`;
  zip.file("00_Overview.md", overviewMd);

  // 2. Sections
  plan.sections.forEach((sec, index) => {
    let md = `# ${sec.title}\n\n${processMarkdown(sec.content)}\n\n`;
    
    if (sec.items && sec.items.length > 0) {
      md += `## Components & Tasks\n\n`;
      sec.items.forEach(item => {
        md += `### ${item.title}\n`;
        if (item.type) {
          md += `**Category:** ${item.type}\n\n`;
        }
        md += `${processMarkdown(item.description)}\n\n`;
      });
    }
    
    const fileName = `${String(index + 1).padStart(2, '0')}_${sec.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    zip.file(fileName, md);
  });

  zip.generateAsync({ type: "blob" }).then(content => {
    saveAs(content, `${plan.title.replace(/[^a-z0-9]/gi, '_')}_Plan.zip`);
  });
};
